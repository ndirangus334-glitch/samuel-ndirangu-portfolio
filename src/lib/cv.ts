/**
 * Loads Samuel's CV (the PDF named in profile.cv). The single-file build embeds
 * the PDF at build time as __CV_EMBED__; everywhere else it is fetched from the
 * site's own files.
 */
import { profile } from '../data/portfolio';

let cached: Promise<Uint8Array | null> | null = null;

function decodeBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const isPdf = (b: Uint8Array) => b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46; // %PDF

export function loadCv(): Promise<Uint8Array | null> {
  if (!cached) {
    cached = (async () => {
      const embedded = typeof __CV_EMBED__ === 'string' ? __CV_EMBED__ : '';
      if (embedded) return decodeBase64(embedded);
      try {
        const res = await fetch(profile.cv.url);
        if (!res.ok) return null;
        const bytes = new Uint8Array(await res.arrayBuffer());
        return isPdf(bytes) ? bytes : null;
      } catch {
        return null;
      }
    })().then((bytes) => {
      if (!bytes) cached = null; // allow a retry on the next click
      return bytes;
    });
  }
  return cached;
}
