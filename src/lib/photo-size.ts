import { createHash } from "crypto";
import fs from "fs";
import path from "path";

/**
 * Real pixel size of a photo in /public, read from the file header at build
 * time. The 3D ring needs every photo's shape up front, and true width/height
 * on the grid images stops the page jumping while they load.
 *
 * Server only. Handles JPEG (with EXIF rotation), PNG, GIF and WebP. Anything
 * unreadable returns 3:2, so a bad file can never fail a build.
 */
export type PhotoSize = { w: number; h: number };

const FALLBACK: PhotoSize = { w: 1500, h: 1000 };
const cache = new Map<string, PhotoSize>();

function exifTurned(b: Buffer, at: number, len: number): boolean {
  if (b.toString("latin1", at, at + 4) !== "Exif") return false;
  const t = at + 6;
  const le = b.toString("latin1", t, t + 2) === "II";
  const u16 = (o: number) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
  const u32 = (o: number) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const dir = t + u32(t + 4);
  const n = u16(dir);
  for (let i = 0; i < n; i++) {
    const e = dir + 2 + i * 12;
    if (e + 12 > at + len) return false;
    if (u16(e) === 0x0112) return u16(e + 8) >= 5;
  }
  return false;
}

function jpeg(b: Buffer): PhotoSize | null {
  let i = 2;
  let turned = false;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) {
      i++;
      continue;
    }
    const m = b[i + 1];
    if (m === 0xff) {
      i++;
      continue;
    }
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) {
      i += 2;
      continue;
    }
    const len = b.readUInt16BE(i + 2);
    if (m === 0xe1) turned = exifTurned(b, i + 4, len - 2) || turned;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = b.readUInt16BE(i + 5);
      const w = b.readUInt16BE(i + 7);
      return turned ? { w: h, h: w } : { w, h };
    }
    i += 2 + len;
  }
  return null;
}

function read(b: Buffer): PhotoSize | null {
  if (b[0] === 0xff && b[1] === 0xd8) return jpeg(b);
  const sig = b.toString("latin1", 0, 12);
  if (sig.slice(1, 4) === "PNG") return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (sig.startsWith("GIF")) return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (sig.startsWith("RIFF") && sig.endsWith("WEBP")) {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") {
      const v = b.readUInt32LE(21);
      return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) };
    }
  }
  return null;
}

export function photoSize(src: string): PhotoSize {
  const hit = cache.get(src);
  if (hit) return hit;
  let size: PhotoSize | null = null;
  if (src.startsWith("/")) {
    try {
      const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", decodeURIComponent(src.split("?")[0]));
      size = read(fs.readFileSync(file));
    } catch {
      size = null;
    }
  }
  const out = size && size.w > 0 && size.h > 0 ? size : FALLBACK;
  cache.set(src, out);
  return out;
}

/** True when two paths hold the very same picture (many covers are a copy of the post's first photo). */
export function samePhoto(a: string, b: string): boolean {
  if (a === b) return true;
  if (!a.startsWith("/") || !b.startsWith("/")) return false;
  try {
    const sum = (src: string) =>
      createHash("md5")
        .update(fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", decodeURIComponent(src))))
        .digest("hex");
    return sum(a) === sum(b);
  } catch {
    return false;
  }
}
