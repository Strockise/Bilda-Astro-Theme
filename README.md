# Bilda — Construction Astro + Strapi Theme

A construction company theme for **Astro 7**, with blog posts and projects managed in **Strapi 5**.

**Live demo:** https://bilda-astro-theme.vercel.app

| Folder              | What it is                                                                 |
| :------------------ | :------------------------------------------------------------------------- |
| [`Astro/`](Astro)   | The Astro theme (pages, components, styles). See [Astro/README.md](Astro/README.md). |
| [`Strapi/`](Strapi) | The Strapi CMS with content types and demo content. See [Strapi/README.md](Strapi/README.md). |

## Quick start

Requires Node.js 22.12+.

```sh
# 1. CMS
cd Strapi
cp .env.example .env      # then replace the placeholder secrets
npm install
npm run seed              # demo blogs, projects and images
npm run develop           # http://localhost:1337/admin

# 2. Site (in a second terminal)
cd Astro
cp .env.example .env
npm install
npm run dev               # http://localhost:4321
```

## Features

- Two home page layouts, About, Services, Projects, Blog, Contact and a 404 page
- Blog post and project detail pages generated from Strapi, with related posts
- Scroll, hover and load animations, background videos, sliders, marquee and a mobile menu
- Strapi Blocks rich text, SEO and Open Graph tags
- Fully static output: Strapi media is copied into the build, so any static host works
- Strapi MCP server enabled for AI-assisted content editing
