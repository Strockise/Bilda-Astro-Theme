// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Production URL, used for canonical and Open Graph URLs
  site: process.env.SITE_URL || 'https://example.com',
  build: {
    // Keep Astro's bundled CSS as an external /_astro/*.css file instead of inlining it
    inlineStylesheets: 'never',
  },
  env: {
    schema: {
      STRAPI_URL: envField.string({ context: 'server', access: 'secret', default: 'http://localhost:1337' }),
      // Optional read-only API token. Leave empty when the Public role can read blogs and projects.
      STRAPI_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Copy Strapi media into public/uploads at build time, so the built site does not hotlink Strapi.
      STRAPI_DOWNLOAD_MEDIA: envField.boolean({ context: 'server', access: 'public', default: true }),
    },
  },
});
