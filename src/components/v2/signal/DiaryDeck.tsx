"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { startGalleryRenderIn } from "@/components/v2/intro/gallery-render-in";
import { readEntry, useEntryState, writeEntry } from "@/lib/entry-state";
import { noBreak } from "@/lib/no-break";
import { tear } from "./glitch";
import { ear } from "./sound";

/**
 * Big diary cards. Cards on screen when the page opens (or the filter changes)
 * glitch in; cards further down use the live site's code render as they are
 * scrolled to. Every card is in the page's HTML so search engines see all of
 * them; the ones past the fold are only hidden until asked for.
 *
 * The filter, the number of cards on show and the scroll position are kept on
 * the history entry, so Back from a post returns to the same place.
 */
export type DiaryCard = { slug: string; title: string; day: string; kind: string; excerpt: string; image: string; focus?: string };

const BATCH = 12;
const Y_KEY = "eeDeckY";

export default function DiaryDeck({ cards, kinds }: { cards: DiaryCard[]; kinds?: string[] }) {
  const deck = useRef<HTMLDivElement | null>(null);
  const [kind, setKind] = useEntryState<string | null>("eeDeckKind", null, (v) => v === null || (typeof v === "string" && !!kinds?.includes(v)));
  const [shown, setShown] = useEntryState<number>("eeDeckShown", BATCH, (v) => typeof v === "number" && v >= BATCH && v <= cards.length + BATCH);
  // where to scroll once the saved filter and card count are back on screen
  const backTo = useRef<{ y: number; kind: string | null; shown: number } | null>(null);
  // after "Show more" from the keyboard: which card gets focus next
  const focusAt = useRef<number | null>(null);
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
  }, [setShown]);

  // Back to this page: note where the reader was. Then keep that note current.
  useEffect(() => {
    const y = readEntry<number>(Y_KEY);
    if (typeof y === "number" && y > 0) {
      backTo.current = { y, kind: readEntry<string | null>("eeDeckKind") ?? null, shown: readEntry<number>("eeDeckShown") ?? BATCH };
    }
    let t = 0;
    const save = () => writeEntry(Y_KEY, Math.round(window.scrollY));
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(save, 200);
    };
    // let the restore below run first, so its target isn't overwritten
    const start = window.setTimeout(() => window.addEventListener("scroll", onScroll, { passive: true }), 400);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = deck.current;
    if (!root) return;
    const to = backTo.current;
    if (to && to.kind === kind && to.shown === shown) {
      backTo.current = null;
      requestAnimationFrame(() => window.scrollTo(0, to.y));
    }
    if (focusAt.current !== null) {
      root.querySelectorAll<HTMLElement>(".eg-card:not([hidden])")[focusAt.current]?.focus();
      focusAt.current = null;
    }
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
      <div ref={deck} className="eg-deck" onClickCapture={() => writeEntry(Y_KEY, Math.round(window.scrollY))}>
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
          onClick={(e) => {
            ear("look");
            // pressed from the keyboard: carry focus to the first new card
            if (e.detail === 0) focusAt.current = shown;
            setShown((n) => n + BATCH);
          }}
        >
          Show {Math.min(BATCH, picked.length - shown)} more of {picked.length}
        </button>
      ) : null}
    </>
  );
}
