/**
 * Shared paragraph-level text utilities.
 *
 * Used by useContentVersioning, useRealtimeCheck, and useHarper for
 * consistent HTML stripping, paragraph splitting, and hashing.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Paragraph {
  text: string;
  offset: number; // character offset within the full plain text
  hash: string;
}

// ---------------------------------------------------------------------------
// HTML stripping (block-tag-aware)
// ---------------------------------------------------------------------------

const BLOCK_TAGS = new Set([
  'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'DIV', 'BLOCKQUOTE', 'LI', 'TR', 'PRE',
]);

/**
 * Convert HTML to plain text, preserving paragraph boundaries as `\n`.
 * Block-level elements and `<br>` tags each produce a newline so that
 * paragraph-level hashing works correctly.
 */
export function stripHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  const elements = div.querySelectorAll('*');
  for (const el of elements) {
    if (el.tagName === 'BR') {
      el.replaceWith(document.createTextNode('\n'));
    } else if (BLOCK_TAGS.has(el.tagName)) {
      el.appendChild(document.createTextNode('\n'));
    }
  }
  return div.textContent || div.innerText || '';
}

// ---------------------------------------------------------------------------
// Hashing (djb2)
// ---------------------------------------------------------------------------

/** Fast djb2 string hash, returned as a decimal string. */
export function hashString(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return String(h);
}

// ---------------------------------------------------------------------------
// Paragraph splitting
// ---------------------------------------------------------------------------

/**
 * Split plain text (already stripped of HTML) into non-empty paragraphs.
 * Each paragraph carries its character offset within the full text and a
 * djb2 hash of its trimmed content.
 */
export function splitIntoParagraphs(text: string): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const parts = text.split('\n');
  let offset = 0;

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.length > 0) {
      paragraphs.push({
        text: trimmed,
        offset: offset + (part.length - part.trimStart().length),
        hash: hashString(trimmed),
      });
    }
    offset += part.length + 1;
  }

  return paragraphs;
}
