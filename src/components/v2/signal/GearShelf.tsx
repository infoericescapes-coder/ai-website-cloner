"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { calm, clamp } from "./frame";
import { tearOnSight } from "./glitch";

/**
 * Movement for the gear page: the list of names follows you down the page,
 * photos glitch in as they arrive and settle to full size in the middle of the
 * screen. The page itself is plain server HTML and works without any of this.
 */
export default function GearShelf({ names, children }: { names: { id: string; name: string }[]; children: ReactNode }) {
  const bar = useRef<HTMLDivElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = root.current;
    const tabs = bar.current;
    if (!host || !tabs) return;
    const things = [...host.querySelectorAll<HTMLElement>(".eg-thing")];
    const links = [...tabs.querySelectorAll<HTMLElement>("a")];
    const off = tearOnSight(host.querySelectorAll<HTMLImageElement>(".eg-big img"));
    const still = calm();
    let raf = 0;
    let on = -1;
    const run = () => {
      raf = 0;
      let best = -1;
      let dist = 0.5;
      things.forEach((t, i) => {
        const r = t.getBoundingClientRect();
        const q = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
        if (!still) t.style.setProperty("--sc", String(1 - Math.abs(q) * 0.1));
        if (Math.abs(q) < dist) {
          dist = Math.abs(q);
          best = i;
        }
      });
      if (best < 0 || best === on) return;
      on = best;
      links.forEach((l, i) => l.toggleAttribute("data-on", i === best));
      const l = links[best];
      tabs.scrollTo({ left: l.offsetLeft - tabs.clientWidth / 2 + l.offsetWidth / 2, behavior: still ? "auto" : "smooth" });
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    ask();
    return () => {
      off();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <>
      <nav className="eg-jump" aria-label="Jump to a piece of gear">
        <div ref={bar} className="eg-wrap">
          {names.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.name}
            </a>
          ))}
        </div>
      </nav>
      <div ref={root} className="eg-wrap">
        {children}
      </div>
    </>
  );
}
