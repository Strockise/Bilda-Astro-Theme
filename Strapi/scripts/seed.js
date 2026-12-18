'use strict';

/**
 * Seeds Strapi with the Bilda demo content (data/seed.json + data/uploads/*).
 *
 *   npm run seed            # only seeds an empty database
 *   npm run seed -- --force # deletes existing blogs/projects first
 *
 * Stop `npm run develop` before running this script (both use the same SQLite file).
 */
const fs = require('node:fs');
const path = require('node:path');
const { createStrapi, compileStrapi } = require('@strapi/strapi');

const DATA_DIR = path.join(__dirname, '..', 'data');
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', gif: 'image/gif' };

const UIDS = {
  blog: 'api::blog.blog',
  project: 'api::project.project',
};

async function uploadImage(strapi, fileName, alt = '') {
  const existing = await strapi.query('plugin::upload.file').findOne({ where: { name: fileName } });
  if (existing) return existing;
  const filepath = path.join(DATA_DIR, 'uploads', fileName);
  const ext = fileName.split('.').pop().toLowerCase();
  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      files: { filepath, originalFilename: fileName, mimetype: MIME[ext], size: fs.statSync(filepath).size },
      data: { fileInfo: { name: fileName, alternativeText: alt, caption: '' } },
    });
  return file;
}

/** Replace `{ type: 'image', file }` placeholders with the uploaded media object Strapi Blocks expects. */
async function resolveBlocks(strapi, blocks) {
  const out = [];
  for (const block of blocks) {
    if (block.type !== 'image') {
      out.push(block);
      continue;
    }
    const f = await uploadImage(strapi, block.file);
    out.push({
      type: 'image',
      image: {
        name: f.name,
        alternativeText: f.alternativeText || '',
        url: f.url,
        caption: f.caption || '',
        width: f.width,
        height: f.height,
        formats: f.formats,
        hash: f.hash,
        ext: f.ext,
        mime: f.mime,
        size: f.size,
        previewUrl: f.previewUrl || null,
        provider: f.provider,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      },
      children: [{ type: 'text', text: '' }],
    });
  }
  return out;
}

async function setPublicPermissions(strapi) {
  const role = await strapi.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  for (const uid of Object.values(UIDS)) {
    for (const action of ['find', 'findOne']) {
      const name = `${uid}.${action}`;
      const exists = await strapi.query('plugin::users-permissions.permission').findOne({ where: { action: name, role: role.id } });
      if (!exists) await strapi.query('plugin::users-permissions.permission').create({ data: { action: name, role: role.id } });
    }
  }
}

async function createAll(strapi, uid, items) {
  // seed.json is ordered oldest -> newest so createdAt reproduces the original ordering
  for (const { image, thumbnail, content, ...fields } of items) {
    const img = await uploadImage(strapi, image, fields.title);
    const thumb = await uploadImage(strapi, thumbnail, fields.title);
    await strapi.documents(uid).create({
      data: { ...fields, image: img.id, thumbnail: thumb.id, content: await resolveBlocks(strapi, content) },
      status: 'published',
    });
    // keep createdAt strictly increasing even on fast machines
    await new Promise((r) => setTimeout(r, 20));
  }
}

async function seed(strapi, { force }) {
  const count = (await strapi.documents(UIDS.blog).count({})) + (await strapi.documents(UIDS.project).count({}));
  if (count > 0 && !force) {
    console.log(`Database already has ${count} entries - skipping (use --force to reseed).`);
    return;
  }
  if (force) {
    for (const uid of Object.values(UIDS)) await strapi.db.query(uid).deleteMany({});
  }

  const { blogs, projects } = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'seed.json'), 'utf8'));
  await createAll(strapi, UIDS.blog, blogs);
  console.log(`- ${blogs.length} blogs`);
  await createAll(strapi, UIDS.project, projects);
  console.log(`- ${projects.length} projects`);
}

async function main() {
  const force = process.argv.includes('--force');
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    await seed(app, { force });
    await setPublicPermissions(app);
    console.log('- Public role can read blogs and projects');
  } finally {
    await app.destroy();
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
