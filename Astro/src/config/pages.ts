/**
 * Interaction ids of each page. The scroll / hover / load animations bundled in /js/interactions.js
 * are registered per page id, so a page must pass the matching id to BaseLayout.
 * A new page can reuse the id of the page it was copied from.
 */
export const pageIds = {
  home: '699291959eb29e4bba022e57',
  homeV2: '6992a6ab5600146415346efc',
  about: '6992a6ba6c99f26d8f3cccd1',
  service: '6992a6ca9bd5e8cdf39a185a',
  project: '6992a6de9f45fec357560184',
  projectPost: '699616d47fda1d0e2917f7ad',
  blog: '6992a6f32f654bc834346f24',
  blogPost: '699553ea25370ca5d2430098',
  contact: '6992a703b996aa07a3345560',
  notFound: '699d571e19b49e6e3c6f9a66',
} as const;
