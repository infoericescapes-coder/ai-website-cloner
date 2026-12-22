"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFound } from "./found";
import { calm } from "./frame";
import { ear } from "./sound";

/**
 * The footer listens: a signal line that can be plucked, a prompt that types
 * the way on once it is seen, and the time in Sydney. The link is real and in
 * the page from the start; only the typing is decoration.
 */
type FooterPlace = { name: string; route: string; hidden: boolean };
type Way = { cmd: string; text: string; href: string };

const cased = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const slugOf = (s: string) => s.toLowerCase().replace(/ /g, "-");
const goTo = (p: FooterPlace): Way => ({ cmd: `cd ../${slugOf(p.name)}`, text: `Next place: ${cased(p.name)}`, href: p.route });

function wayOn(path: string, places: FooterPlace[], found: string[]): Way {
  const i = places.findIndex((p) => p.route === path);
  if (i >= 0) return goTo(places[(i + 1) % places.length]);
  if (path.startsWith("/blog-1/") && !/^\/blog-1\/(category|tag)\//.test(path)) return { cmd: "cd ../my-gear", text: "See what’s in the bag", href: "/my-gear" };
  if (path === "/my-gear") return goTo(places[1 % places.length]);
  if (path.startsWith("/blog-1")) return goTo(places[places.length - 1]);
  const hiding = places.filter((p) => p.hidden);
  if (!hiding.length) return goTo(places[0]);
  const n = hiding.filter((p) => found.includes(p.route.slice(1))).length;
  const next = hiding.find((p) => !found.includes(p.route.slice(1))) ?? hiding[0];
  const text = !n
    ? `${hiding.length} frames, on no list`
    : n < hiding.length
      ? `${n} of ${hiding.length} recovered`
      : `All ${hiding.length} recovered. It knows you now.`;
  return { cmd: "ls hidden", text, href: next.route };
}

const GAP = 5;

export default function FooterSignal({ places }: { places: FooterPlace[] }) {
  const path = usePathname() ?? "/";
  const found = useFound();
  const way = wayOn(path, places, found);
  const root = useRef<HTMLDivElement | null>(null);
  const line = useRef<HTMLCanvasElement | null>(null);
  const prompt = useRef<HTMLElement | null>(null);
  const clock = useRef<HTMLSpanElement | null>(null);
  const cmd = way.cmd;

  useEffect(() => {
    const w = root.current;
    const c = line.current;
    const b = prompt.current;
    const k = clock.current;
    const x = c?.getContext("2d");
    const foot = w?.closest("footer");
    if (!w || !c || !b || !k || !x || !foot) return;
    const still = calm();
    let W = 0;
    let H = 0;
    let y = new Float32Array(0);
    let v = new Float32Array(0);
    let raf = 0;
    let live = true;
    let seen = false;
    let typed = still;
    let last: [number, number] | null = null;
    let beat = 0;
    const timers = new Set<number>();
    const wait = (ms: number) =>
      new Promise<void>((r) => {
        const t = window.setTimeout(() => {
          timers.delete(t);
          r();
        }, ms);
        timers.add(t);
      });
    w.classList.toggle("is-done", still);
    b.textContent = still ? cmd : "";

    const draw = () => {
      x.clearRect(0, 0, W, H);
      x.beginPath();
      for (let i = 0; i < y.length; i++) {
        if (i) x.lineTo(i * GAP, H / 2 + y[i]);
        else x.moveTo(0, H / 2 + y[i]);
      }
      x.strokeStyle = "rgba(95,181,60,.55)";
      x.lineWidth = 1;
      x.stroke();
    };
    const size = () => {
      const R = Math.min(2, devicePixelRatio || 1);
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * R;
      c.height = H * R;
      x.setTransform(R, 0, 0, R, 0, 0);
      const n = Math.ceil(W / GAP) + 2;
      y = new Float32Array(n);
      v = new Float32Array(n);
      draw();
    };
    const pluck = (X: number, f: number) => {
      const m = X / GAP;
      for (let i = Math.max(1, Math.floor(m - 7)); i < Math.min(y.length - 1, m + 8); i++) v[i] += f * Math.exp(-((i - m) ** 2) / 9);
    };
    const tellTime = () => {
      k.textContent = `SYD ${new Date().toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
    };
    const run = (t: number) => {
      raf = 0;
      if (!live || !seen) return;
      // a heartbeat runs along the line now and then
      if (t > beat) {
        if (beat) pluck(W * 0.04, -5.5);
        beat = t + 6500;
      }
      for (let s = 0; s < 3; s++) {
        for (let i = 1; i < y.length - 1; i++) v[i] = (v[i] + (y[i - 1] + y[i + 1] - 2 * y[i]) * 0.34 - y[i] * 0.0016) * 0.9935;
        for (let i = 1; i < y.length - 1; i++) y[i] = Math.max(-H / 2 + 2, Math.min(H / 2 - 2, y[i] + v[i]));
      }
      draw();
      raf = requestAnimationFrame(run);
    };
    const type = async () => {
      if (typed) return;
      typed = true;
      await wait(350);
      for (let i = 1; i <= cmd.length && live; i++) {
        b.textContent = cmd.slice(0, i);
        ear("key", 0.4);
        await wait(45 + Math.random() * 60);
      }
      await wait(260);
      if (!live) return;
      w.classList.add("is-done");
      ear("enter");
    };
    const move = (e: PointerEvent) => {
      if (still) return;
      const r = c.getBoundingClientRect();
      const X = e.clientX - r.left;
      const Y = e.clientY - r.top;
      if (last && Y > -8 && Y < H + 8) {
        const near = 1 - Math.min(1, Math.abs(Y - H / 2) / (H * 0.7));
        const f = Math.max(-7, Math.min(7, (Y - last[1]) * 0.5 + Math.abs(X - last[0]) * 0.05 * (Y < H / 2 ? 1 : -1))) * near;
        if (Math.abs(f) > 0.15) {
          pluck(X, f);
          if (Math.abs(f) > 2) ear("key", 0.35);
        }
      }
      last = [X, Y];
    };
    const down = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      if (!still && e.clientY < r.bottom + 10) {
        pluck(e.clientX - r.left, -6);
        ear("hop", 2);
      }
    };
    const out = () => {
      last = null;
    };
    foot.addEventListener("pointermove", move);
    foot.addEventListener("pointerdown", down);
    foot.addEventListener("pointerleave", out);
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (!seen) return;
        tellTime();
        if (!raf && !still) raf = requestAnimationFrame(run);
        void type();
      },
      { threshold: 0.35 },
    );
    io.observe(w);
    const ro = new ResizeObserver(size);
    ro.observe(c);
    tellTime();
    const sec = window.setInterval(() => {
      if (seen) tellTime();
    }, 1000);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.clearInterval(sec);
      timers.forEach((t) => window.clearTimeout(t));
      io.disconnect();
      ro.disconnect();
      foot.removeEventListener("pointermove", move);
      foot.removeEventListener("pointerdown", down);
      foot.removeEventListener("pointerleave", out);
    };
  }, [cmd, path]);

  return (
    <div ref={root} className="eg-end">
      <canvas ref={line} aria-hidden />
      <div className="eg-end-row">
        <span className="eg-prompt" aria-hidden>
          <i>ghost@ee:~$</i> <b ref={prompt} />
        </span>
        <Link href={way.href}>{way.text}</Link>
        <span ref={clock} className="eg-clock" aria-hidden />
      </div>
    </div>
  );
}
