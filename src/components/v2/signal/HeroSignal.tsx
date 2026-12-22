"use client";

import { useEffect, useRef } from "react";
import { whenIntroDone } from "@/components/v2/intro/archive-intro-engine";
import { calm } from "./frame";
import { ear } from "./sound";

/**
 * In the dark. Eric's portrait, drawn as signal lines, sits inside the black
 * part of the homepage hero only and is faded out before the photograph
 * begins. Move there and the lines lift around the hand; leave and he sinks
 * back. Computers only: a phone has no dark part to hide him in.
 */
const TINTS = ["rgba(95,181,60,.13)", "rgba(95,190,70,.26)", "rgba(110,205,90,.44)", "rgba(150,220,130,.64)", "rgba(214,236,200,.82)"];
const STEP = 5;
const DX = 4;

function start(c: HTMLCanvasElement, hero: HTMLElement): () => void {
  const x = c.getContext("2d");
  if (!x) return () => {};
  const still = calm();
  let W = 0;
  let H = 0;
  let R = 1;
  let f: Float32Array | null = null;
  let cols = 0;
  let rows = 0;
  let raf = 0;
  let live = true;
  let seen = true;
  let px = -999;
  let py = -999;
  let lift = 0;
  let want = 0;
  let met = false;
  let auto = 0;
  let next = performance.now() + 3800;
  const im = new Image();

  const size = () => {
    W = c.clientWidth;
    H = c.clientHeight;
    if (!W || !im.naturalWidth) return;
    R = Math.min(2, devicePixelRatio || 1);
    c.width = W * R;
    c.height = H * R;
    cols = Math.ceil(W / DX) + 1;
    rows = Math.ceil(H / STEP) + 3;
    const t = document.createElement("canvas");
    t.width = cols;
    t.height = rows;
    const q = t.getContext("2d", { willReadFrequently: true });
    if (!q) return;
    const h = H * 1.02;
    const w = (h * im.naturalWidth) / im.naturalHeight;
    q.filter = "blur(.6px)";
    // his face is 64% across the picture: put that at the middle of the dark
    q.drawImage(im, (W * 0.52 - w * 0.64) / DX, (H - h) / 2 / STEP, w / DX, h / STEP);
    const d = q.getImageData(0, 0, cols, rows).data;
    f = new Float32Array(cols * rows);
    for (let i = 0; i < f.length; i++) f[i] = Math.pow(d[i * 4] / 255, 0.8);
    wake();
  };
  const draw = (t: number) => {
    if (!f) return;
    x.setTransform(R, 0, 0, R, 0, 0);
    x.clearRect(0, 0, W, H);
    const rad = Math.min(W * 0.62, 340);
    const lines: number[][] = [[], [], [], [], []];
    x.lineWidth = 1.15;
    x.lineJoin = "round";
    for (let j = 0; j < rows; j++) {
      const y = j * STEP;
      let lx = 0;
      let ly = 0;
      let lb = -1;
      for (let i = 0; i < cols; i++) {
        const X = i * DX;
        const v = f[j * cols + i];
        const D = Math.hypot(X - px, (y - py) * 1.15);
        const g = Math.pow(Math.max(0, 1 - D / rad), 0.8) * lift;
        const Y = y - v * (6 + 20 * g) + Math.sin(X * 0.04 + t * 0.0011 + j * 0.4) * (0.25 + 1.5 * v);
        const q = v * (0.13 + 1.5 * g) + 0.05 * g;
        const b = q < 0.035 ? -1 : Math.min(4, (q * 5.5) | 0);
        if (i && (b >= 0 || lb >= 0)) lines[Math.max(b, lb, 0)].push(lx, ly, X, Y);
        lx = X;
        ly = Y;
        lb = b;
      }
    }
    lines.forEach((a, k) => {
      if (!a.length) return;
      x.beginPath();
      for (let i = 0; i < a.length; i += 4) {
        x.moveTo(a[i], a[i + 1]);
        x.lineTo(a[i + 2], a[i + 3]);
      }
      x.strokeStyle = TINTS[k];
      x.stroke();
    });
  };
  const run = () => {
    raf = 0;
    if (!live || !seen) return;
    const n = performance.now();
    if (!want && n > next) {
      auto = n;
      next = n + 15000;
    }
    const s = (n - auto) / 4200;
    if (auto && s < 1 && !want) {
      px = W * (0.34 + 0.32 * s);
      py = H * (0.52 - 0.1 * Math.sin(s * 5));
      lift += (Math.sin(s * Math.PI) * 0.75 - lift) * 0.06;
    } else lift += (want - lift) * (want ? 0.1 : 0.035);
    draw(n);
    if (!still) raf = requestAnimationFrame(run);
  };
  function wake() {
    if (!raf && live && seen) raf = requestAnimationFrame(run);
  }
  const move = (e: PointerEvent) => {
    if (still) return;
    const r = c.getBoundingClientRect();
    const X = e.clientX - r.left;
    const Y = e.clientY - r.top;
    if (X >= 0 && X <= W && Y >= 0 && Y <= H) {
      if (!want && lift < 0.05) {
        px = X;
        py = Y;
      }
      px += (X - px) * 0.35;
      py += (Y - py) * 0.35;
      want = 1;
      next = performance.now() + 15000;
      if (!met) {
        met = true;
        ear("odd");
      }
    } else want = 0;
  };
  const out = () => {
    want = 0;
  };
  im.onload = size;
  im.src = "/images/home/signal-portrait.jpg";
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerdown", move);
  hero.addEventListener("pointerleave", out);
  const ro = new ResizeObserver(size);
  ro.observe(c);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    wake();
  });
  io.observe(c);
  return () => {
    live = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerdown", move);
    hero.removeEventListener("pointerleave", out);
    x.clearRect(0, 0, c.width, c.height);
  };
}

export default function HeroSignal() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    const hero = c?.closest<HTMLElement>(".ee-hero");
    if (!c || !hero || window.innerWidth < 760) return;
    let stop: (() => void) | null = null;
    let live = true;
    // never while the login intro is copying the page
    whenIntroDone(() => {
      if (live) stop = start(c, hero);
    });
    return () => {
      live = false;
      stop?.();
    };
  }, []);
  return <canvas ref={ref} className="eg-dark" aria-hidden />;
}
