import { defineApp } from '@strapi/strapi';

/** Read-only actions the Astro site needs; granted to the Public role so no API token is required. */
const PUBLIC_ACTIONS = ['api::blog.blog.find', 'api::blog.blog.findOne', 'api::project.project.find', 'api::project.project.findOne'];

export default defineApp({
  register() {},

  async bootstrap({ strapi }) {
    const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
    if (!publicRole) return;
    for (const action of PUBLIC_ACTIONS) {
      const existing = await strapi.db
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action, role: publicRole.id } });
      if (!existing) {
        await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: publicRole.id } });
      }
    }
  },
});
