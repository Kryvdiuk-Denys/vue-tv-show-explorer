const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

const BLOCK_TAG = /<\/?(?:p|br|div|li|ul|ol|h[1-6])\b[^>]*>/gi;
const ANY_TAG = /<[^>]*>/g;
const ENTITY = /&(?:(amp|lt|gt|quot|apos|nbsp)|#(\d{1,7}));/g;

/**
 * Transforms HTML-fragment (exmp, summary from TVmaze) into txt,
 * to show safely with v-html.
 */
export function stripHtml(html: string): string {
  return html
    .replace(BLOCK_TAG, ' ')
    .replace(ANY_TAG, '')
    .replace(ENTITY, (match, named?: string, numeric?: string) => {
      if (named) {
        return NAMED_ENTITIES[named] ?? match;
      }

      const codePoint = Number(numeric);

      return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    })
    .replace(/\s+/g, ' ')
    .trim();
}
