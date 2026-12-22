/** One photo, as the ring, the grid and the full view all know it. */
export type Frame = {
  src: string;
  w: number;
  h: number;
  /** Number shown to the visitor, from 1. */
  n: number;
  alt: string;
  /** A hidden frame: shown as raw signal until somebody holds on to it. */
  latent?: boolean;
  /** ...and this visitor has already recovered it. */
  found?: boolean;
  /** Set on signposts (the about page's ring of places): name, and where it goes. */
  name?: string;
  href?: string;
};

export const pad = (n: number) => String(n).padStart(2, "0");
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const hash1 = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The site's own image optimiser. Widths must be ones next.config.ts allows. */
export const photoUrl = (src: string, w: 640 | 1200 | 1920 | 2048) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

const ready = new Map<string, Promise<HTMLImageElement>>();

/** Fetches and decodes once, then answers from memory. */
export function fetchPhoto(url: string): Promise<HTMLImageElement> {
  const hit = ready.get(url);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    i.decoding = "async";
    i.src = url;
    i.decode().then(
      () => done(i),
      () => (i.naturalWidth ? done(i) : fail(new Error("photo failed"))),
    );
  });
  ready.set(url, p);
  p.catch(() => ready.delete(url));
  // Keep the last forty: enough for a long look round, small enough for a phone.
  if (ready.size > 40) {
    const first = ready.keys().next().value;
    if (first) ready.delete(first);
  }
  return p;
}
