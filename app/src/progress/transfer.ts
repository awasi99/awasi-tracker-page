// Moving progress between the website and the app.
// The website's "نقل تقدمي إلى التطبيق" button makes a code like
//   AWASI1.eyJ2IjoyLC4uLn0
// (base64url of the same JSON it keeps in the browser) and a link
//   awasitracker://import?code=AWASI1....
// The app also reads an offline copy downloaded from the website (its
// window.__MY_SEED__) and plain JSON, v1 or v2.
import { normalize, type Progress } from './model';

export const CODE_PREFIX = 'AWASI1.';

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function utf8Encode(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    let c = ch.codePointAt(0)!;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

function utf8Decode(b: number[]): string {
  let s = '';
  for (let i = 0; i < b.length; ) {
    const c = b[i++];
    let cp: number;
    if (c < 0x80) cp = c;
    else if (c < 0xe0) cp = ((c & 31) << 6) | (b[i++] & 63);
    else if (c < 0xf0) cp = ((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else cp = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    s += String.fromCodePoint(cp);
  }
  return s;
}

export function b64urlEncode(s: string): string {
  const b = utf8Encode(s);
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    if (i + 1 < b.length) out += B64[(n >> 6) & 63];
    if (i + 2 < b.length) out += B64[n & 63];
  }
  return out;
}

export function b64urlDecode(s: string): string {
  const clean = s.replace(/\+/g, '-').replace(/\//g, '_').replace(/[=\s]/g, '');
  const bytes: number[] = [];
  let buf = 0, bits = 0;
  for (const ch of clean) {
    const v = B64.indexOf(ch);
    if (v < 0) throw new Error('bad code');
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buf >> bits) & 255);
    }
  }
  return utf8Decode(bytes);
}

export function encodeProgress(p: Progress): string {
  const payload = { v: 2, name: p.name || '', done: p.done };
  return CODE_PREFIX + b64urlEncode(JSON.stringify(payload));
}

/**
 * Reads progress from whatever the student pasted or opened: a transfer code,
 * an awasitracker:// link, JSON, or the HTML of an offline copy of the website.
 * Returns null when nothing usable is in it.
 */
export function decodeProgress(input: string): Progress | null {
  const text = (input || '').trim();
  if (!text) return null;

  const codeMatch = /AWASI1\.([A-Za-z0-9_\-]+)/.exec(text);
  if (codeMatch) {
    try {
      return normalize(JSON.parse(b64urlDecode(codeMatch[1])));
    } catch {
      return null;
    }
  }

  // Offline copy of the website: <script id="seedScript">window.__MY_SEED__={...};</script>
  const seed = /window\.__MY_SEED__\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/.exec(text);
  if (seed) {
    try {
      return normalize(JSON.parse(seed[1]));
    } catch {
      return null;
    }
  }

  if (text.startsWith('{')) {
    try {
      return normalize(JSON.parse(text));
    } catch {
      return null;
    }
  }
  return null;
}
