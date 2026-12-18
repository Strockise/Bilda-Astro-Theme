import { getCollection } from 'astro:content';

/** All blog posts, newest first. */
export const getBlogs = async () => (await getCollection('blogs')).sort((a, b) => a.data.order - b.data.order);

/** All projects, newest first. */
export const getProjects = async () => (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

/** "March 9, 2026" - the date format the template uses. */
export const formatDate = (date: Date | null) =>
  date ? date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '';
