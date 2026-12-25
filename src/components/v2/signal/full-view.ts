import { calm, clamp, fetchPhoto, hash1, pad, photoUrl, type Frame } from "./frame";
import { ear } from "./sound";

/**
 * Full view: one photo on black, torn into the next in scan lines. The next
 * and previous photos are fetched ahead, and the photo on screen stays until
 * the new one is ready, so changing photos never shows a blank.
 *
 * Attached to <body> on purpose: position:fixed does not work inside the page's
 * animated wrapper.
 */
type Box = [number, number, number, number];

function receiver(cv: HTMLCanvasElement) {
  const x = cv.getContext("2d");
  let now: HTMLImageElement | null = null;
  let W = 0;
  let H = 0;
  let R = 1;
  let raf = 0;
  let ticket = 0;
  const size = () => {
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || (w === W && h === H)) return;
    W = w;
    H = h;
    R = Math.min(2, devicePixelRatio || 1);
    cv.width = W * R;
    cv.height = H * R;
  };
  const box = (i: HTMLImageElement): Box => {
    const s = Math.min(W / i.naturalWidth, H / i.naturalHeight);
    const w = i.naturalWidth * s;
    const h = i.naturalHeight * s;
    return [(W - w) / 2, (H - h) / 2, w, h];
  };
  const still = () => {
    if (!x) return;
    size();
    x.setTransform(R, 0, 0, R, 0, 0);
    x.globalAlpha = 1;
    x.clearRect(0, 0, W, H);
    if (now) {
      x.imageSmoothingQuality = "high";
      x.drawImage(now, ...box(now));
    }
  };
  const row = (i: HTMLImageElement, b: Box, y: number, h: number, dx: number, a: number) => {
    const t = Math.max(y, b[1]);
    const e = Math.min(y + h, b[1] + b[3]);
    if (!x || e <= t || a <= 0) return;
    const k = i.naturalHeight / b[3];
    x.globalAlpha = a;
    x.drawImage(i, 0, (t - b[1]) * k, i.naturalWidth, (e - t) * k, b[0] + dx, t, b[2], e - t);
  };
  async function to(url: string, dir: number, first: boolean): Promise<boolean> {
    const me = ++ticket;
    let i: HTMLImageElement;
    try {
      i = await fetchPhoto(url);
    } catch {
      return false;
    }
    if (me !== ticket || !x) return true;
    size();
    cancelAnimationFrame(raf);
    const old = now;
    now = i;
    if (calm() || document.hidden) {
      still();
      return true;
    }
    const ob = old && box(old);
    const nb = box(i);
    const t0 = performance.now();
    const T = first ? 820 : 600;
    const st = 3;
    if (!first) ear("hop", Math.random() * 5);
    const step = (t: number) => {
      const q = clamp((t - t0) / T);
      x.setTransform(R, 0, 0, R, 0, 0);
      x.globalAlpha = 1;
      x.clearRect(0, 0, W, H);
      x.save();
      const l = ob ? Math.min(ob[0], nb[0]) : nb[0];
      const r = ob ? Math.max(ob[0] + ob[2], nb[0] + nb[2]) : nb[0] + nb[2];
      x.beginPath();
      x.rect(l, 0, r - l, H);
      x.clip();
      for (let y = 0; y < H; y += st) {
        const n = (y / st) | 0;
        const p = clamp(q * 1.75 - (y / H) * 0.45 - hash1(n + 7) * 0.3);
        const e = 1 - Math.pow(1 - p, 3);
        const band = hash1(((n / 6) | 0) + 3) - 0.5;
        if (old && ob && p < 0.6) row(old, ob, y, st, -dir * e * (90 + band * 260), 1 - p * 1.7);
        if (p > 0) row(i, nb, y, p < 1 ? st - 0.9 * (1 - e) : st, dir * (1 - e) * (110 + band * 320), Math.min(1, p * 1.5));
        if (first && p > 0.02 && p < 0.5 && hash1(n * 3 + 1) > 0.86) {
          x.globalAlpha = 0.5 * (1 - p * 2);
          x.fillStyle = "#5fb53c";
          x.fillRect(nb[0], y, nb[2], 1);
        }
      }
      x.restore();
      x.globalAlpha = 1;
      if (q < 1) raf = requestAnimationFrame(step);
      else still();
    };
    step(t0);
    return true;
  }
  const ro = new ResizeObserver(still);
  ro.observe(cv);
  return {
    to,
    stop() {
      ticket++;
      ro.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}

export type FullViewOptions = {
  frames: Frame[];
  index: number;
  /** Name shown beside the frame number, e.g. "JAPAN". */
  label: string;
  total: number;
  /** Lets the ring keep an unrecovered hidden frame out of the full view. */
  allowed?: (i: number) => boolean;
  onClose?: (i: number) => void;
};

let openNow: ((keepEntry?: boolean) => void) | null = null;
export const fullViewOpen = () => openNow !== null;

/**
 * The full view owns one history entry, so the browser's Back closes the photo
 * instead of changing the page underneath it. The entry is a copy of the
 * current one (same address, same router state) with this mark added.
 */
const MARK = "eeFullView";
const marked = () => {
  const s: unknown = history.state;
  return typeof s === "object" && s !== null && MARK in s;
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = "") => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** Opens the full view. Returns a function that closes it. */
export function openFullView({ frames, index, label, total, allowed, onClose }: FullViewOptions): () => void {
  // swapping one photo set for another keeps the history entry already in place
  if (openNow) openNow(true);
  const N = frames.length;
  if (!N) return () => {};
  const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const wide = innerWidth * Math.min(2, devicePixelRatio || 1);
  const big = wide <= 1300 ? 1200 : wide <= 2000 ? 1920 : 2048;

  const root = el("div", "eg-fv");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.tabIndex = -1;
  root.setAttribute("aria-label", `${label} photos, full screen`);
  const top = el("div", "eg-fv-row");
  const where = el("span", "eg-fv-pos");
  where.setAttribute("aria-live", "polite");
  const close = el("button", "eg-fv-btn", "close");
  close.type = "button";
  const stage = el("div", "eg-fv-stage");
  const cv = el("canvas", "eg-fv-cv");
  cv.setAttribute("role", "img");
  const wait = el("span", "eg-fv-wait", "receiving");
  const foot = el("div", "eg-fv-row");
  const prev = el("button", "eg-fv-btn", "prev");
  const next = el("button", "eg-fv-btn", "next");
  prev.type = next.type = "button";
  top.append(where, close);
  stage.append(cv, wait);
  if (N > 1) foot.append(prev, next);
  root.append(top, stage, foot);
  document.body.append(root);
  const html = document.documentElement;
  const wasOverflow = html.style.overflow;
  html.style.overflow = "hidden";

  const rx = receiver(cv);
  let j = index;
  const at = (m: number) => ((m % N) + N) % N;
  const show = async (m: number, d: number, first = false) => {
    let hop = 0;
    while (allowed && !allowed(at(m)) && hop++ < N) m += d;
    j = at(m);
    const f = frames[j];
    const mine = j;
    cv.setAttribute("aria-label", f.alt);
    where.replaceChildren(el("b", "", label), ` frame ${pad(f.n)} of ${total}`);
    const slow = window.setTimeout(() => {
      if (j === mine) wait.hidden = false;
    }, 250);
    wait.textContent = "receiving";
    const ok = await rx.to(photoUrl(f.src, big), d, first);
    window.clearTimeout(slow);
    if (j !== mine) return;
    wait.hidden = ok;
    if (!ok) wait.textContent = "this photo did not load, try next";
    [1, -1, 2].forEach((o) => {
      const k = at(j + o);
      if (!allowed || allowed(k)) void fetchPhoto(photoUrl(frames[k].src, big)).catch(() => {});
    });
  };
  wait.hidden = true;

  const shut = (keepEntry = false) => {
    if (openNow !== shut) return;
    openNow = null;
    rx.stop();
    root.remove();
    html.style.overflow = wasOverflow;
    removeEventListener("keydown", key, true);
    removeEventListener("popstate", onPop);
    onClose?.(j);
    if (back?.isConnected) back.focus({ preventScroll: true });
    // closed by hand: step off our own entry, so Back still means "the page before"
    if (keepEntry !== true && marked()) history.back();
  };
  // Back (or Forward) while a photo is open: the browser has already left our entry
  const onPop = () => shut(true);
  const key = (k: KeyboardEvent) => {
    if (k.key === "Escape") shut();
    else if (k.key === "ArrowLeft") void show(j - 1, -1);
    else if (k.key === "ArrowRight") void show(j + 1, 1);
    else if (k.key === "Tab") {
      const list = [close, ...(N > 1 ? [prev, next] : [])];
      const i = list.indexOf(document.activeElement as HTMLButtonElement);
      list[i < 0 ? (k.shiftKey ? list.length - 1 : 0) : (i + (k.shiftKey ? -1 : 1) + list.length) % list.length].focus();
    } else return;
    k.stopPropagation();
    k.preventDefault();
  };
  addEventListener("keydown", key, true);
  addEventListener("popstate", onPop);
  if (!marked()) history.pushState({ ...(history.state as Record<string, unknown> | null), [MARK]: 1 }, "");
  close.onclick = () => shut();
  prev.onclick = () => void show(j - 1, -1);
  next.onclick = () => void show(j + 1, 1);

  // swipe to change, tap to close
  let sx: number | null = null;
  let sy = 0;
  stage.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    sy = e.clientY;
  });
  stage.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const d = e.clientX - sx;
    const v = e.clientY - sy;
    sx = null;
    if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(v)) void show(j + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
    else if (Math.abs(d) < 6 && Math.abs(v) < 6) shut();
  });
  stage.addEventListener("pointercancel", () => {
    sx = null;
  });
  openNow = shut;
  // the dialog itself, not the button: Safari would draw a focus box after a touch
  root.focus({ preventScroll: true });
  void show(j, 1, true);
  return () => shut();
}
