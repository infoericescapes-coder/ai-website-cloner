import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/v2/chrome/Reveal";
import { ArchiveBanner, ArchiveEnvelope, BracketPanel, PackColumn } from "@/components/v2/PackChrome";
import PresetPackFormV2 from "@/components/v2/PresetPackFormV2";
import { SYDNEY_CHROME } from "@/lib/preset-signup";

/**
 * Sydney Chrome (`/sydneychrome`): the free preset from the film simulations
 * post, with its own MailerLite form. Confirming the email lands on
 * /sydneychrome/download. Copy comes from Eric's Gumroad listing and guide.
 */
export const metadata: Metadata = {
  title: "Sydney Chrome · ERIC ESCAPES",
  description:
    "A free Lightroom preset. My version of that honest, documentary Classic Chrome feeling, soft, warm but muted, with a fine film grain over the top.",
};

const MUTED = "#8B8F86";
const INK = "#F2EFE6";

const BULLETS: readonly string[] = [
  "One preset (.xmp) for Lightroom Classic, desktop, and Mobile",
  "A plain-English install and usage guide",
  "No spam. Unsubscribe whenever.",
];

export default function SydneyChromePage() {
  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      <PackColumn style={{ paddingTop: 64 }}>
        <Reveal>
          <Link
            href="/store"
            className="eg-m ee-artnav-back"
            style={{ display: "inline-flex", alignItems: "center", minHeight: 44, textDecoration: "none", transition: "color 120ms ease" }}
          >
            ← Shop
          </Link>
          <ArchiveBanner file="FILE · EE-03" cat="CAT. EE-SYD-03" />
          <div className="eg-m" style={{ marginTop: 26 }}>
            Lightroom preset · 1 look · free
          </div>
          <h1 className="eg-h1 eg-pack-h" style={{ margin: "18px 0 0" }}>
            Sydney Chrome
          </h1>
          <p className="eg-read" style={{ margin: "26px 0 0", color: INK, maxWidth: "62ch" }}>
            My version of that honest, documentary Classic Chrome feeling, the
            one I keep chasing shooting around home. A bit of the nostalgia I
            felt as a kid heading into Sydney city.
          </p>
          <p className="eg-read" style={{ margin: "14px 0 0", color: MUTED, maxWidth: "62ch" }}>
            It is free on purpose. It is not the destination, it is the door.
          </p>
        </Reveal>
      </PackColumn>

      <PackColumn style={{ marginTop: 48 }}>
        <Reveal>
          <Image
            src="/images/sydneychrome/tram-bench.jpg"
            alt="Person in a conical hat on a bench as a red tram passes behind"
            width={1800}
            height={1200}
            sizes="(min-width: 860px) 860px, 100vw"
            style={{ width: "100%", height: "auto" }}
          />
        </Reveal>
      </PackColumn>

      <PackColumn style={{ marginTop: 56 }}>
        <Reveal>
          <BracketPanel>
            <h2 className="eg-h2 eg-pack-h" style={{ margin: 0 }}>
              Send me Sydney Chrome
            </h2>
            <p className="eg-read" style={{ margin: "22px 0 0", color: INK, maxWidth: "64ch" }}>
              Drop your email, click the link I send you, and it is yours. Load
              it onto a photo, see what it does, then start pushing sliders and
              watch what moves.
            </p>
            <ul className="flex flex-col" style={{ gap: 11, margin: "26px 0 0", padding: 0, listStyle: "none" }}>
              {BULLETS.map((bullet) => (
                <li key={bullet} className="flex items-baseline" style={{ gap: 12 }}>
                  <span style={{ color: MUTED, fontSize: 13 }} aria-hidden>
                    →
                  </span>
                  <span className="eg-read" style={{ color: INK }}>
                    {bullet}
                  </span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 34, maxWidth: 420 }}>
              <PresetPackFormV2 pack={SYDNEY_CHROME} />
            </div>
          </BracketPanel>
        </Reveal>
      </PackColumn>

      <PackColumn style={{ marginTop: 76 }}>
        <Reveal>
          <h2 className="eg-h2 eg-pack-h" style={{ margin: 0 }}>
            The look
          </h2>
          <p className="eg-read" style={{ margin: "16px 0 0", color: MUTED, maxWidth: "66ch" }}>
            Soft and a touch hazy: lifted shadows and a gentle pull-back on
            clarity, so nothing feels clinical. Muted overall so the frame does
            not shout, but the warmth stays in skin and earth tones. Built for
            RAW, fine on most modern Fujifilm cameras.
          </p>
          <div className="grid grid-cols-1 gap-[2px] md:grid-cols-2" style={{ marginTop: 36 }}>
            <Image
              src="/images/sydneychrome/tram-street.jpg"
              alt="Red tram beside an old brick building on a Sydney street"
              width={1201}
              height={1800}
              sizes="(min-width: 768px) 430px, 100vw"
              style={{ width: "100%", height: "auto" }}
            />
            <Image
              src="/images/sydneychrome/harbour-glass.jpg"
              alt="Person walking by the harbour, seen through angled glass"
              width={1200}
              height={1800}
              sizes="(min-width: 768px) 430px, 100vw"
              style={{ width: "100%", height: "auto" }}
            />
          </div>
          <p className="eg-m" style={{ margin: "13px 0 0", textAlign: "center" }}>
            Sydney Chrome, on real streets.
          </p>
        </Reveal>
      </PackColumn>

      <PackColumn style={{ marginTop: 64, paddingBottom: 120 }}>
        <Reveal>
          <p className="eg-read" style={{ margin: 0, color: INK, maxWidth: "66ch" }}>
            This is the worked example from{" "}
            <Link href="/blog-1/rethinking-fujifilm-film-simulations" className="eg-link">
              Rethinking Fujifilm Film Simulations
            </Link>
            . Want more looks after this one? The{" "}
            <Link href="/visualdiary" className="eg-link">
              Visual Diary Collection
            </Link>{" "}
            is free too.
          </p>
          <ArchiveEnvelope envelope="Archive Envelope / EE-03" />
        </Reveal>
      </PackColumn>
    </div>
  );
}
