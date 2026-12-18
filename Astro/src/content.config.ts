import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { fetchAll, toImg, downloadMedia, type StrapiMedia } from './lib/strapi';
import { renderBlocks } from './lib/richtext';

/*
 * Both CMS systems of the theme are served by Strapi (see ../Strapi):
 *  - Blogs    -> /blog, /blog/[slug], home v2 and about page lists
 *  - Projects -> /project, /project/[slug], home v1 and home v2 lists
 * Entries are keyed by slug and sorted newest first.
 */

const img = z.object({
  src: z.string(),
  srcset: z.string().optional(),
  alt: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
});

interface StrapiBlog {
  title: string;
  slug: string;
  readTime: string | null;
  authorName: string | null;
  publishDate: string | null;
  metaDescription: string | null;
  image: StrapiMedia | null;
  thumbnail: StrapiMedia | null;
  content: unknown[] | null;
}

interface StrapiProject {
  title: string;
  slug: string;
  subtitle: string | null;
  shortDescription: string | null;
  location: string | null;
  image: StrapiMedia | null;
  thumbnail: StrapiMedia | null;
  content: unknown[] | null;
}

const blogs = defineCollection({
  loader: async () => {
    const data = await fetchAll<StrapiBlog>('blogs', { sort: 'createdAt:desc', populate: '*' });
    const entries = data.map((b, order) => ({
      id: b.slug,
      order,
      title: b.title,
      readTime: b.readTime ?? '',
      authorName: b.authorName ?? '',
      publishDate: b.publishDate,
      metaDescription: b.metaDescription ?? '',
      image: toImg(b.image, 'Blog Post Image'),
      thumbnail: toImg(b.thumbnail, ''),
      html: renderBlocks(b.content, b.title),
    }));
    await downloadMedia();
    return entries;
  },
  schema: z.object({
    order: z.number(),
    title: z.string(),
    readTime: z.string(),
    authorName: z.string(),
    publishDate: z.coerce.date().nullable(),
    metaDescription: z.string(),
    image: img.nullable(),
    /** Background of the post header */
    thumbnail: img.nullable(),
    /** Rendered rich text */
    html: z.string(),
  }),
});

const projects = defineCollection({
  loader: async () => {
    const data = await fetchAll<StrapiProject>('projects', { sort: 'createdAt:desc', populate: '*' });
    const entries = data.map((p, order) => ({
      id: p.slug,
      order,
      title: p.title,
      subtitle: p.subtitle ?? '',
      shortDescription: p.shortDescription ?? '',
      location: p.location ?? '',
      image: toImg(p.image, 'Project Image'),
      thumbnail: toImg(p.thumbnail, ''),
      html: renderBlocks(p.content, p.title),
    }));
    await downloadMedia();
    return entries;
  },
  schema: z.object({
    order: z.number(),
    title: z.string(),
    /** Service / category label, e.g. "Commercial Construction" */
    subtitle: z.string(),
    shortDescription: z.string(),
    location: z.string(),
    image: img.nullable(),
    /** Background of the project header */
    thumbnail: img.nullable(),
    html: z.string(),
  }),
});

export const collections = { blogs, projects };
