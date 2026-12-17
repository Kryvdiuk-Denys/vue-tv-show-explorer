/**
 * TVmaze returns link on an image with http://. On https page the browser
 * blocks or replaces such resources, so we convert the address to https.
 */
export function toHttpsUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  return url.startsWith('http://') ? `https://${url.slice('http://'.length)}` : url;
}
