# Bilda — Construction Astro Theme

Bilda is a construction company theme for builders, architects and engineering firms. It ships two home pages, About, Service, Projects, Blog, Contact and 404 pages, scroll and hover animations, background videos, sliders and a contact form. Blog posts and projects come from a [Strapi](https://strapi.io) CMS.

## Pages

| Route | Content |
| --- | --- |
| `/` | Home V1 |
| `/home-v2` | Home V2 |
| `/about` | About |
| `/service` | Services |
| `/project` | All projects (Strapi) |
| `/project/[slug]` | Project detail (Strapi) |
| `/blog` | All blog posts (Strapi) |
| `/blog/[slug]` | Blog post with related posts (Strapi) |
| `/contact` | Contact form |
| `/404` | Not found |

## Quick start

You need Node.js 22.12 or newer.

The CMS lives in the `Strapi/` folder next to this one. Start it first:

```bash
cd Strapi
npm install
cp .env.example .env        # then fill in the secrets, see Strapi/README.md
npm run seed                # optional: imports the demo blogs and projects
npm run develop             # http://localhost:1337/admin
```

Strapi also exposes an MCP server, so AI assistants can manage blogs and projects. See `Strapi/README.md`.

Then start the site:

```bash
cd Astro
npm install
cp .env.example .env
npm run dev                 # http://localhost:4321
```

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `STRAPI_URL` | yes | Base URL of Strapi, no trailing slash. Default `http://localhost:1337`. |
| `STRAPI_TOKEN` | no | Read-only API token. Not needed when the Public role can read blogs and projects (the bundled Strapi app grants this on start). |
| `STRAPI_DOWNLOAD_MEDIA` | no | `true` (default) copies Strapi images into `public/uploads` at build time, so the site does not hotlink Strapi. |
| `SITE_URL` | yes in production | Your domain, used for canonical and Open Graph URLs. |

## How the CMS works

Content is fetched from Strapi's REST API at build time by Astro content collections (`src/content.config.ts`):

- **Blogs** (`/api/blogs`): title, slug, read time, author name, publish date, image, header image (`thumbnail`), content (rich text blocks), meta description.
- **Projects** (`/api/projects`): title, slug, service label (`subtitle`), short description, location, image, header image (`thumbnail`), content (rich text blocks).

Both lists are sorted newest first. Rich text is rendered by `src/lib/richtext.ts`. Because pages are static, **rebuild the site after editing content** — in production, add a Strapi webhook (Settings → Webhooks) that calls a Vercel/Netlify deploy hook on entry publish/unpublish.

## Project structure

```
src/
  components/
    layout/      Navbar, Footer
    sections/    one folder per page, one component per section
    seo/         SeoMeta (title, description, canonical, Open Graph)
    ui/          BackgroundVideo
  config/
    site.ts      site name, default title/description, share image, social links
    pages.ts     interaction ids per page (see below)
  layouts/       BaseLayout (head, styles, scripts)
  lib/           Strapi client, rich text renderer, content helpers
  pages/         routes
  styles/        theme CSS
  middleware.ts  marks links to the current page (active nav state)
public/
  images/  videos/  js/
```

## Customising

- **Site name, SEO defaults, social links:** `src/config/site.ts`.
- **Text and images of a section:** edit the matching file in `src/components/sections/<page>/`.
- **Navigation and footer:** `src/components/layout/Navbar.astro` and `Footer.astro`.
- **Styles:** `src/styles/bilda.webflow.css` (theme), `webflow.css` (base components), `normalize.css`.
- **Contact form:** add an `action` URL to the `<form>` in `src/components/sections/contact/ContactForm.astro` (for example a Formspree or Basin endpoint). The form posts there and shows the built-in success or error message. Without an action it only shows the success message.

### Animations

Scroll, hover and load animations, the mobile menu, dropdowns, tabs and sliders are run by `public/js/interactions.js` with GSAP (`public/js/gsap`). Animations are registered per page id: each page passes its id from `src/config/pages.ts` to `BaseLayout`, and animated elements carry `data-w-id` attributes. Keep those attributes when you edit a section. A new page can reuse the id of the page it was copied from.

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the production site to `./dist/` (Strapi must be reachable) |
| `npm run preview` | Preview the build locally |

## Deploying

Any static host works. On Vercel or Netlify set `STRAPI_URL` (a publicly reachable Strapi, e.g. Strapi Cloud), optionally `STRAPI_TOKEN`, and `SITE_URL`.

## Credits

Design by [Glimix Studio](https://glimix.studio/). Images and videos are for demo use.
