import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PhotoRing from "@/components/v2/signal/PhotoRing";
import TearIn from "@/components/v2/signal/TearIn";
import type { Frame } from "@/components/v2/signal/frame";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { photoSize } from "@/lib/photo-size";
import { PLACES, PLACE_COVER } from "@/lib/places";

/** About: Eric's own words, his portrait, and a ring of the places filed so far that opens each gallery. */
export const metadata: Metadata = {
  title: "About · ERIC ESCAPES",
  description: "Travel and street photographer from Sydney. About Eric Escapes, this visual diary, and why the camera came back out.",
};

const places: Frame[] = PLACES.map((p, i) => ({
  src: PLACE_COVER[p.route],
  alt: `${p.name}, ${p.frames} frames`,
  name: p.name,
  href: p.route,
  n: i + 1,
  ...photoSize(PLACE_COVER[p.route]),
}));

export default function AboutPage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <div className="eg-about">
          <TearIn className="eg-portrait">
            <Image src="/images/about/portrait.jpg" alt="Eric in front of Mount Fuji" fill priority sizes="(max-width: 760px) 100vw, 56vw" />
          </TearIn>
          <div>
            <h1 className="eg-h1 eg-abouthead">I photograph how places feel</h1>
            <p>
              Eric Escapes is the working archive of Eric, a street and travel photographer based in Sydney. Since 2019 the frames have been
              filed by place rather than by date, because memory works in places, not months.
            </p>
            <p>
              The pictures are about the in-between: station platforms, food windows, last light on ordinary streets. If a frame needs a
              caption to matter, it doesn’t go in.
            </p>
            <p>
              Photography started as a childhood curiosity, then sat on the back burner for years. It came back after the world got turned
              upside down, and it hasn’t been put down since. No chasing perfection or trends, just what it actually feels like to be in a
              place.
            </p>
            <figure className="eg-aboutself">
              <Image
                src="/images/about/mirror-japan.jpg"
                alt="Eric photographing his own reflection in a round street mirror in Japan"
                width={750}
                height={499}
                sizes="(max-width: 760px) 100vw, 380px"
              />
              <figcaption className="eg-m">Self-portrait, Japan</figcaption>
            </figure>
            <p className="eg-aboutlinks">
              <a className="eg-link" href="https://www.instagram.com/ericescapes" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a className="eg-link" href="https://ericescapes.substack.com" target="_blank" rel="noopener noreferrer">
                Substack
              </a>
              <Link className="eg-link" href="/my-gear">
                My gear
              </Link>
            </p>
          </div>
        </div>
      </div>
      <section className="eg-sec">
        <div className="eg-wrap">
          <h2 className="eg-h2 eg-ringhead">Filed so far</h2>
        </div>
        <PhotoRing frames={places} label="Places" total={places.length} />
        <ul className="eg-wrap eg-m eg-placelist" aria-label="All places">
          {PLACES.map((p) => (
            <li key={p.route}>
              <Link href={p.route}>{p.name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
