import { calm, clamp, hash1 } from "./frame";

/**
 * The glitch, at full strength (Eric, 23 Dec 2026). Rows of the photo slide in
 * over the real image, then the canvas goes and the clean photo stays.
 * The image underneath is never changed, so nothing can be left broken.
 */
export function tear(img: HTMLImageElement, big = false) {
  if (calm() || document.hidden) return;
  const box = img.parentElement;
  if (!box) return;
  const go = () => {
    const w = img.offsetWidth;
    const h = img.offsetHeight;
    if (!w || !h || !img.naturalWidth) return;
    box.querySelectorAll<HTMLCanvasElement>(`canvas.eg-tear`).forEach((c) => {
      if (c.dataset.of === img.src) c.remove();
    });
    const m = w * 0.14;
    const c = document.createElement("canvas");
    const R = Math.min(1.5, devicePixelRatio || 1);
    const x = c.getContext("2d");
    if (!x) return;
    const T = big ? 820 : 660;
    c.className = "eg-tear";
    c.dataset.of = img.src;
    c.setAttribute("aria-hidden", "true");
    c.width = (w + m * 2) * R;
    c.height = h * R;
    // the before and after comparison keeps its own halves
    const after = img.dataset.half === "after";
    const before = img.dataset.half === "before";
    const clip = after
      ? `inset(0 ${m}px 0 calc(${m}px + (100% - ${m * 2}px) * var(--x, .5)))`
      : before
        ? `inset(0 calc(${m}px + (100% - ${m * 2}px) * (1 - var(--x, .5))) 0 ${m}px)`
        : "none";
    c.style.cssText = `position:absolute;left:${img.offsetLeft - m}px;top:${img.offsetTop}px;width:${w + m * 2}px;height:${h}px;max-width:none;pointer-events:none;clip-path:${clip}`;
    box.append(c);
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s;
    const pos = getComputedStyle(img).objectPosition.split(" ").map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5));
    const sx = (img.naturalWidth - sw) * (pos[0] ?? 0.5);
    const sy = (img.naturalHeight - h / s) * (pos[1] ?? 0.5);
    const t0 = performance.now();
    x.scale(R, R);
    const step = (t: number) => {
      const q = Math.max(0, (t - t0) / T);
      if (q >= 1 || !c.isConnected) {
        c.remove();
        return;
      }
      x.clearRect(0, 0, w + m * 2, h);
      x.fillStyle = "#030403";
      x.globalAlpha = 0.86 * (1 - q * q);
      x.fillRect(m - 1, 0, w + 2, h);
      for (let y = 0; y < h; y += 3) {
        const n = (y / 3) | 0;
        const v = clamp(q * 1.75 - (y / h) * 0.45 - hash1(n + 7) * 0.3);
        const e = 1 - Math.pow(1 - v, 3);
        const k = hash1(((n / 6) | 0) + 3) - 0.5;
        const al = Math.min(1, v * 1.6);
        if (al <= 0) continue;
        x.globalAlpha = al;
        x.drawImage(img, sx, sy + y / s, sw, 3 / s, m + clamp((1 - e) * (w * 0.13 + k * w * 0.36), -m, m), y, w, 3);
        if (v > 0.02 && v < 0.5 && hash1(n * 3 + 1) > 0.9) {
          x.globalAlpha = 0.45 * (1 - v * 2);
          x.fillStyle = "#5fb53c";
          x.fillRect(m, y, w, 1);
        }
      }
      requestAnimationFrame(step);
    };
    step(t0);
  };
  if (img.complete && img.naturalWidth) go();
  else img.addEventListener("load", go, { once: true });
}

/** Tears each photo in once, the first time it comes into view. */
export function tearOnSight(imgs: Iterable<HTMLImageElement>) {
  const o = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        o.unobserve(e.target);
        tear(e.target as HTMLImageElement);
      }),
    { threshold: 0.3 },
  );
  for (const i of imgs) o.observe(i);
  return () => o.disconnect();
}
