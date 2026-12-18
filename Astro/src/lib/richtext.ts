/**
 * Renders Strapi "blocks" rich text to HTML. The output matches the markup the theme's
 * `.w-richtext` styles were written for (headings, paragraphs, lists, quotes, code and
 * full-width image figures).
 */
import { mediaUrl } from './strapi';

type Inline =
  | { type: 'text'; text: string; bold?: boolean; italic?: boolean; underline?: boolean; strikethrough?: boolean; code?: boolean }
  | { type: 'link'; url: string; children: Inline[] };

type Block =
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: Inline[] }
  | { type: 'list'; format: 'ordered' | 'unordered'; children: Block[] }
  | { type: 'list-item'; children: Inline[] }
  | { type: 'quote'; children: Inline[] }
  | { type: 'code'; children: Inline[] }
  | { type: 'image'; image: { url: string; alternativeText?: string | null; width?: number | null } };

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(nodes: Inline[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === 'link') {
        const external = /^https?:\/\//.test(node.url);
        return `<a href="${escape(node.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inline(node.children)}</a>`;
      }
      let html = escape(node.text).replace(/\n/g, '<br>');
      if (node.code) html = `<code>${html}</code>`;
      if (node.bold) html = `<strong>${html}</strong>`;
      if (node.italic) html = `<em>${html}</em>`;
      if (node.underline) html = `<u>${html}</u>`;
      if (node.strikethrough) html = `<s>${html}</s>`;
      return html;
    })
    .join('');
}

function block(node: Block, fallbackAlt: string): string {
  switch (node.type) {
    case 'paragraph':
      return `<p>${inline(node.children)}</p>`;
    case 'heading':
      return `<h${node.level}>${inline(node.children)}</h${node.level}>`;
    case 'list': {
      const tag = node.format === 'ordered' ? 'ol' : 'ul';
      return `<${tag}>${node.children.map((child) => block(child, fallbackAlt)).join('')}</${tag}>`;
    }
    case 'list-item':
      return `<li>${inline(node.children)}</li>`;
    case 'quote':
      return `<blockquote>${inline(node.children)}</blockquote>`;
    case 'code':
      return `<pre><code>${inline(node.children)}</code></pre>`;
    case 'image': {
      const { url, alternativeText, width } = node.image;
      const max = width ? ` style="max-width:${width}px"` : '';
      return `<figure class="w-richtext-figure-type-image w-richtext-align-fullwidth"${max}><div><img src="${escape(mediaUrl(url))}" alt="${escape(alternativeText || fallbackAlt)}" loading="lazy"></div></figure>`;
    }
    default:
      return '';
  }
}

/**
 * Converts a blocks array to an HTML string (image URLs are resolved/downloaded through mediaUrl).
 * Images without alternative text in Strapi fall back to `fallbackAlt` (e.g. the entry title).
 */
export const renderBlocks = (blocks: unknown[] | null | undefined, fallbackAlt = '') =>
  (blocks ?? []).map((b) => block(b as Block, fallbackAlt)).join('');
