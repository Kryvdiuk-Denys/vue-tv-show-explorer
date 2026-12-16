import { describe, expect, it } from 'vitest';

import { stripHtml } from './stripHtml';

describe('stripHtml', () => {
  it('removes inline tags and keeps the text', () => {
    expect(stripHtml('<p>Hello <b>world</b>, again.</p>')).toBe('Hello world, again.');
  });

  it('separates paragraphs and line breaks with a space', () => {
    expect(stripHtml('<p>One</p><p>Two</p>Three<br />Four')).toBe('One Two Three Four');
  });

  it('decodes common entities exactly once', () => {
    expect(stripHtml('Tom &amp; Jerry &quot;live&quot; &amp;lt;')).toBe('Tom & Jerry "live" &lt;');
  });

  it('decodes numeric entities', () => {
    expect(stripHtml('It&#39;s &#8212; fine')).toBe("It's — fine");
  });

  it('does not treat <pre> as a block tag', () => {
    expect(stripHtml('a<pre>b</pre>c')).toBe('abc');
  });

  it('returns an empty string for empty input', () => {
    expect(stripHtml('')).toBe('');
  });
});
