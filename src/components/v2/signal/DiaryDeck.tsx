"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { startGalleryRenderIn } from "@/components/v2/intro/gallery-render-in";
import { noBreak } from "@/lib/no-break";
import { tear } from "./glitch";
import { ear } from "./sound";

/**
 * Big diary cards. Cards on screen when the page opens (or the filter changes)
 * glitch in; cards further down use the live site's code render as they are
 * scrolled to. Every card is in the page's HTML so search engines see all of
 * them; the ones past the fold are only hidden until asked for.
 */
export type DiaryCard = { slug: string; title: string; day: string; kind: string; excerpt: string; image: string; focus?: string };

const BATCH = 12;

export default function DiaryDeck({ cards, kinds }: { cards: DiaryCard[]; kinds?: string[] }) {
  const deck = useRef<HTMLDivElement | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const [shown, setShown] = useState(BATCH);
  const picked = cards.filter((c) => !kind || c.kind === kind);
  const visible = new Set(picked.slice(0, shown).map((c) => c.slug));

  // The old pager's ?page=3 links still land in the right place.
  useEffect(() => {
    const p = Number.parseInt(new URLSearchParams(window.location.search).get("page") ?? "", 10);
    if (!(p > 1)) return;
    const t = setTimeout(() => {
      setShown(Math.max(BATCH, p * 9));
      requestAnimationFrame(() => deck.current?.children[(p - 1) * 9]?.scrollIntoView({ block: "center" }));
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const root = deck.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>(".eg-card:not([hidden]) .eg-ph").forEach((h) => {
      const r = h.getBoundingClientRect();
      const img = h.querySelector("img");
      if (img && r.top < window.innerHeight && r.bottom > 0) tear(img, true);
    });
    return startGalleryRenderIn(root, ".eg-card:not([hidden])");
  }, [kind, shown]);

  return (
    <>
      {kinds ? (
        <div className="eg-tabs eg-filter" role="group" aria-label="Filter diaries">
          {[null, ...kinds].map((k) => (
            <button
              key={k ?? "all"}
              type="button"
              aria-pressed={k === kind}
              onClick={() => {
                ear("look");
                setKind(k);
                setShown(BATCH);
              }}
            >
              {k ?? "Everything"}
            </button>
          ))}
        </div>
      ) : null}
      <div ref={deck} className="eg-deck">
        {cards.map((c, i) => (
          <Link key={c.slug} href={`/blog-1/${c.slug}`} className="eg-card" hidden={!visible.has(c.slug)}>
            <span className="eg-ph">
              {c.image ? (
                <Image src={c.image} alt="" fill sizes="(max-width: 760px) 100vw, 60vw" style={{ objectPosition: c.focus }} priority={i === 0} loading={i === 0 ? undefined : "lazy"} />
              ) : null}
            </span>
            <span className="eg-card-text">
              <span className="eg-m">{[c.kind, c.day].filter(Boolean).join(", ")}</span>
              <h2 className="eg-h2 eg-card-title">{noBreak(c.title)}</h2>
              {c.excerpt ? <span className="eg-card-x">{c.excerpt}</span> : null}
            </span>
          </Link>
        ))}
      </div>
      {picked.length > shown ? (
        <button
          type="button"
          className="eg-btn is-quiet"
          onClick={() => {
            ear("look");
            setShown((n) => n + BATCH);
          }}
        >
          Show {Math.min(BATCH, picked.length - shown)} more of {picked.length}
        </button>
      ) : null}
    </>
  );
}
