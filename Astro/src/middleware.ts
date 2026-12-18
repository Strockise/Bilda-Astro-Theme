import { defineMiddleware } from 'astro:middleware';

/**
 * Marks every link to the page being rendered with `aria-current="page"` and the `w--current`
 * class (used by the nav, dropdown and footer link styles), like the original template did.
 * Runs at build time for the static pages, so no client-side JavaScript is involved.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;

  const path = context.url.pathname.replace(/\/+$/, '') || '/';
  const href = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const link = new RegExp(`<a([^>]*?) href="${href}/?"([^>]*?)>`, 'g');

  const html = (await response.text()).replace(link, (tag, before: string, after: string) => {
    if (tag.includes('aria-current')) return tag;
    const attrs = `${before} href="${path}" aria-current="page"${after}`;
    return /class="/.test(attrs) ? `<a${attrs.replace(/class="([^"]*)"/, 'class="$1 w--current"')}>` : `<a${attrs} class="w--current">`;
  });

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, headers });
});
