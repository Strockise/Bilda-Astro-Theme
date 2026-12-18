/** Site-wide settings. Edit these to rebrand the theme. */
export const site = {
  name: 'Bilda',
  /** Default <title> and Open Graph title */
  title: 'Bilda - Construction Astro Theme',
  description:
    'Bilda is a premium Astro theme designed for construction companies, architects and engineering firms. Featuring a modern industrial aesthetic, seamless animations and a fully customizable CMS, Bilda helps you showcase your building projects with professional precision.',
  /** Default social share image (in /public) */
  ogImage: '/images/og-image.jpg',
  language: 'en',
  social: {
    x: 'https://x.com',
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
  },
};

/** Builds a page title in the same "Page | Site" pattern the original template used. */
export const pageTitle = (page?: string) => (page ? `${page} | ${site.name}` : site.title);
