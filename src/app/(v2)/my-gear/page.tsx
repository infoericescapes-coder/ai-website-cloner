import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ArticleViewer from "@/components/v2/signal/ArticleViewer";
import type { Frame } from "@/components/v2/signal/frame";
import GearShelf from "@/components/v2/signal/GearShelf";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { GEAR, GEAR_INTRO, GEAR_REST } from "@/lib/gear";
import { noBreak } from "@/lib/no-break";
import { photoSize } from "@/lib/photo-size";

/**
 * My Gear. All content (names, words, photos, links) is in content/gear.json:
 * change it there. Every photo is Eric's own, of his own kit or taken with it.
 */
export const metadata: Metadata = {
  title: "My Gear · ERIC ESCAPES",
  description: "The cameras, lenses and travel tech Eric carries: Fujifilm X-T5, the 23mm, 50mm and 90mm f/2 primes, Ricoh GR III, and what else is in the bag.",
};

/** The photos behind each row of thumbnails, for full screen. */
const shots: Record<string, Frame[]> = Object.fromEntries(
  GEAR.map((g) => [g.id, g.samples.map((src, i) => ({ src, alt: `Shot on ${g.short}, photo ${i + 1}`, n: i + 1, ...photoSize(src) }))]),
);

const Buy = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
  <a href={href} target="_blank" rel="sponsored noopener" className={className}>
    {children}
  </a>
);

export default function MyGearPage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <h1 className="eg-h1 is-big">My gear</h1>
        <p className="eg-lead">{GEAR_INTRO}</p>
      </div>
      <ArticleViewer sets={shots} title="Shot on my gear">
      <GearShelf names={GEAR.map(({ id, name }) => ({ id, name }))}>
        {GEAR.map((g, i) => {
          const size = g.photo ? photoSize(g.photo) : null;
          return (
            <section key={g.id} id={g.id} className="eg-thing" aria-labelledby={`${g.id}-name`}>
              <div className="eg-big">
                {size ? (
                  <Image src={g.photo} alt={g.name} width={size.w} height={size.h} priority={i === 0} sizes="(max-width: 760px) 100vw, 56vw" />
                ) : (
                  <div className="eg-none eg-m">Photo to come</div>
                )}
              </div>
              <div>
                <p className="eg-m">{g.role}</p>
                <h2 id={`${g.id}-name`} className="eg-h2 eg-thing-name">
                  {noBreak(g.name)}
                </h2>
                {g.samples.length ? (
                  <div className="eg-minis">
                    {g.samples.slice(0, 4).map((s, n) => (
                      <button key={s} type="button" data-shot={n} data-set={g.id} aria-label={`Open full screen: shot on ${g.short}, photo ${n + 1}`}>
                        <Image src={s} alt={`Shot on ${g.short}, photo ${n + 1}`} fill sizes="(max-width: 760px) 25vw, 11vw" />
                      </button>
                    ))}
                  </div>
                ) : null}
                <p className="eg-thing-text">{g.text}</p>
                <p className="eg-m">
                  {g.facts.map((f) => (
                    <b key={f}>
                      {f}
                      <br />
                    </b>
                  ))}
                </p>
                <div className="eg-btns">
                  {g.review ? (
                    <Link className="eg-btn" href={`/blog-1/${g.review}`}>
                      Read the review
                    </Link>
                  ) : null}
                  {g.buy ? (
                    <Buy className="eg-btn is-quiet" href={g.buy}>
                      See it on Amazon
                    </Buy>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}
      </GearShelf>
      </ArticleViewer>
      <section className="eg-wrap eg-sec">
        <h2 className="eg-h2">Everything else in the bag</h2>
        <div className="eg-kit">
          {GEAR_REST.map((r) => (
            <div key={r.heading}>
              <h3 className="eg-h3">{r.heading}</h3>
              <ul>
                {r.items.map((it) => (
                  <li key={it.name}>
                    <Buy href={it.buy}>
                      <span>{it.name}</span>
                      {it.note ? <small>{it.note}</small> : null}
                    </Buy>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="eg-m">Amazon links are affiliate links. If you buy through one I may earn a small commission, at no extra cost to you.</p>
      </section>
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
