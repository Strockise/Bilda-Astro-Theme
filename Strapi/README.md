# Bilda — Strapi CMS

The content backend for the Bilda Astro theme. It holds the two CMS collections the site uses:

| Collection | API | Fields |
| --- | --- | --- |
| **Blog** | `/api/blogs` | title, slug, readTime, authorName, publishDate, image (card), thumbnail (post header), content (Blocks), metaDescription |
| **Project** | `/api/projects` | title, slug, subtitle (service label), shortDescription, location, image (card), thumbnail (project header), content (Blocks) |

Both use Draft & Publish. Only published entries appear on the site, newest first.

## Setup

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env
```

Replace every `toBeModified…` / `tobemodified` placeholder in `.env` with a random string. One way to generate them:

```bash
node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"
```

`APP_KEYS` takes two or more comma-separated values.

Then import the demo content (optional) and start Strapi:

```bash
npm run seed       # imports 6 blogs + 4 projects with images (run while Strapi is stopped)
npm run develop    # http://localhost:1337/admin
```

The first visit to `/admin` asks you to create the admin account.

`npm run seed` only runs on an empty database. `npm run seed -- --force` deletes existing blogs and projects first. The demo data lives in `data/seed.json` and `data/uploads/`.

## Permissions

On every start, Strapi gives the **Public** role read access (`find`, `findOne`) to blogs and projects (`src/index.ts`), so the Astro site can fetch them without a token. If you prefer a token, remove that grant, create a read-only API token under **Settings → API Tokens**, and set it as `STRAPI_TOKEN` in the Astro project.

## Strapi MCP server (AI assistants)

This app enables Strapi's built-in [MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) at `POST /mcp` (`config/server.ts`, turn it off with `MCP_ENABLED=false`). An AI assistant connected to it can list, read, create, update, publish and unpublish blogs and projects (tools such as `list_blog`, `create_project`, `publish_blog`).

1. In the admin panel, go to **Settings → Administration Panel → Admin Tokens** and create a token. Give it only the permissions the assistant needs.
2. Connect your client. For Claude Code:

   ```bash
   claude mcp add strapi-mcp --transport http http://localhost:1337/mcp -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```

Keep the token secret: anyone holding it can edit your content. The MCP server cannot upload media or change content types; do that in the admin panel. After content changes, rebuild the Astro site.

## Deploying

Strapi needs a Node host with persistent storage, for example [Strapi Cloud](https://strapi.io/cloud) (`npm run deploy`). For production, use PostgreSQL or MySQL instead of SQLite (`config/database.ts`, `DATABASE_*` variables) and an upload provider such as S3 or Cloudinary for media.

To rebuild the site automatically when content changes, add a webhook under **Settings → Webhooks** that calls your Vercel/Netlify deploy hook on entry publish, unpublish and update.

## Commands

| Command | Action |
| --- | --- |
| `npm run develop` | Start with auto-reload and the admin panel |
| `npm run start` | Start in production mode (run `npm run build` first) |
| `npm run build` | Build the admin panel |
| `npm run seed` | Import the demo content |
