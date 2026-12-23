import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/v2/chrome/Reveal";
import LedDot from "@/components/v2/chrome/LedDot";
import InstaStrip from "@/components/v2/InstaStrip";
import SubscribeBar from "@/components/v2/SubscribeBar";
import IntroGate from "@/components/v2/intro/IntroGate";
import ArchiveIntro from "@/components/v2/intro/ArchiveIntro";
import HeroSignal from "@/components/v2/signal/HeroSignal";
import { PLACES, PLACE_COVER } from "@/lib/places";

/**
 * Home · The Archive (home-archive.md). "Not a blog roll; a location index."
 *
 * Server component. Data sources:
 *  - Place grid  → place-data.json reconciled_final.primary_tiles (6 tiles,
 *    slot 06 = HONG KONG per Eric's locked 2026-07-06 decision). Frame counts
 *    come from each place's gallery list (content/galleries).
 *  - IG strip / subscribe bar → client components (Behold feed / MailerLite).
 *
 * Hover interactivity (image scale, CRT tint, corner brackets, arrows) is
 * CSS-driven (.ee-tile* rules in globals.css), so the grid stays a server
 * component with no per-tile client boundary.
 */

export const metadata: Metadata = {
  title: "Eric Escapes · Visual Archive",
  description:
    "Street and travel photography from the edges of time. A location index, not a blog roll.",
};

const TOTAL_PLACES = PLACES.length;
const TOTAL_FRAMES = PLACES.reduce((sum, t) => sum + t.frames, 0);

export default function Home() {
  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* Archive intro pre-paint gate: first node, runs before the page paints. */}
      <IntroGate />
      {/* ═══════════════════ 1 · HERO ═══════════════════ */}
      <Reveal
        className="ee-hero"
        style={{
          position: "relative",
          maxWidth: 1560,
          margin: "0 auto",
          boxSizing: "border-box",
        }}
      >
        {/* Background photo — 100% mobile / 62% desktop, right-aligned + masked */}
        <div
          aria-hidden
          className="ee-hero-photo"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <Image
            src="/images/home/hero-v2.jpeg"
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, 62vw"
            style={{ objectFit: "cover", objectPosition: "76% 56%" }}
          />
        </div>

        {/* His portrait, as signal, in the black left of the photo (computers only) */}
        <HeroSignal />

        {/* Statement + caret */}
        <h1
          className="ee-hero-statement"
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 12,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            maxWidth: 720,
            textWrap: "pretty",
          }}
        >
          Street and travel photography from the edges of time.
          <span
            aria-hidden
            style={{
              display: "inline-block",
              width: 3,
              height: "0.72em",
              background: "var(--ee-accent)",
              boxShadow: "0 0 9px rgba(var(--ee-accent-rgb), 0.6)",
              marginLeft: 13,
              transform: "translateY(0.06em)",
              animation: "eeBlink 1.15s steps(1) infinite",
            }}
          />
        </h1>

        {/* Frame counter — bottom-right, static */}
        <div
          className="flex items-center"
          style={{
            position: "absolute",
            right: 20,
            bottom: 20,
            gap: 14,
            font: "400 13px/1 var(--eg-mono)",
          }}
        >
          <span style={{ color: "var(--eg-dim)" }}>001</span>
          <span className="flex items-center" style={{ gap: 8 }} aria-hidden>
            {[0.35, 0.18, 0.18, 0.18].map((a, i) => (
              <span
                key={i}
                style={{ width: 18, height: 1, background: `rgba(242,239,230,${a})` }}
              />
            ))}
          </span>
        </div>
      </Reveal>

      {/* ═══════════════════ 2 · INDEX · BY PLACE bar ═══════════════════ */}
      <div
        className="ee-bar eg-bar flex items-center justify-between"
        style={{
          background: "#000",
          borderTop: "1px solid rgba(242,239,230,0.09)",
          borderBottom: "1px solid rgba(242,239,230,0.09)",
          paddingTop: 13,
          paddingBottom: 13,
        }}
      >
        <span>Index by place</span>
        <span>
          {TOTAL_PLACES} places, {TOTAL_FRAMES} frames
        </span>
      </div>

      {/* ═══════════════════ 3 · PLACE GRID (6 tiles) ═══════════════════ */}
      <div
        className="grid"
        style={{
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: 2,
          background: "#050605",
          paddingTop: 2,
        }}
      >
        {PLACES.map((tile, i) => {
          const cover = PLACE_COVER[tile.route];
          const index = String(i + 1).padStart(2, "0");
          return (
            <Reveal
              key={tile.route}
              className="ee-tile ee-tile-span"
              style={{
                aspectRatio: "3 / 4",
                cursor: "pointer",
                overflow: "hidden",
                background: "#0B0D0B",
                position: "relative",
              }}
            >
              <Link
                href={tile.route}
                aria-label={`${tile.name} · ${tile.frames} frames`}
                style={{ position: "absolute", inset: 0, display: "block", zIndex: 5 }}
              >
                <span className="sr-only">{tile.name}</span>
              </Link>

              {/* Cover image — below the fold, so plain lazy. These 3 tiles
                  used to emit priority (rel=preload as=image) and competed with
                  the hero for the LCP connection budget. The hero <Image> above
                  is the SOLE priority image (fetchpriority=high). */}
              {cover && (
                <Image
                  src={cover}
                  alt={`${tile.name}, ${tile.frames} frames`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="ee-tile-img"
                  style={{ objectFit: "cover", objectPosition: tile.pos }}
                />
              )}

              {/* Bottom gradient */}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(5,6,5,0) 40%, rgba(5,6,5,0.82) 100%)",
                }}
              />

              {/* CRT hover tint */}
              <span
                aria-hidden
                className="ee-tile-fx"
                style={{ position: "absolute", inset: 0 }}
              >
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(rgba(var(--ee-accent-rgb),0.08), rgba(var(--ee-accent-rgb),0.08))",
                    animation: "eeCrt 2.6s linear infinite",
                  }}
                />
              </span>

              {/* Index number top-left */}
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  top: 18,
                  left: 20,
                  font: "400 12px/1 var(--eg-mono)",
                  color: "rgba(242,239,230,0.6)",
                }}
              >
                {index}
              </span>

              {/* Corner brackets */}
              <span aria-hidden className="ee-tile-bracket" style={{ position: "absolute", top: 14, left: 14, width: 16, height: 16, borderTop: "1px solid", borderLeft: "1px solid" }} />
              <span aria-hidden className="ee-tile-bracket" style={{ position: "absolute", top: 14, right: 14, width: 16, height: 16, borderTop: "1px solid", borderRight: "1px solid" }} />
              <span aria-hidden className="ee-tile-bracket" style={{ position: "absolute", bottom: 14, left: 14, width: 16, height: 16, borderBottom: "1px solid", borderLeft: "1px solid" }} />
              <span aria-hidden className="ee-tile-bracket" style={{ position: "absolute", bottom: 14, right: 14, width: 16, height: 16, borderBottom: "1px solid", borderRight: "1px solid" }} />

              {/* Place name */}
              <span
                className="ee-tile-name"
                style={{
                  position: "absolute",
                  left: 28,
                  right: 28,
                  bottom: 24,
                  fontWeight: 600,
                  lineHeight: 0.95,
                  letterSpacing: "0.01em",
                  color: "var(--ee-text)",
                }}
              >
                {tile.name}
              </span>

              {/* Arrow bottom-right */}
              <span
                aria-hidden
                className="ee-tile-arrow"
                style={{
                  position: "absolute",
                  right: 26,
                  bottom: 26,
                  fontSize: 16,
                  color: "var(--ee-accent)",
                }}
              >
                →
              </span>
            </Reveal>
          );
        })}
      </div>

      {/* ═══════════════════ 4 · STATUS BAR ═══════════════════ */}
      <div
        className="ee-bar eg-bar flex items-center"
        style={{
          marginTop: 2,
          background: "#000",
          borderTop: "1px solid rgba(242,239,230,0.09)",
          borderBottom: "1px solid rgba(242,239,230,0.09)",
          paddingTop: 13,
          paddingBottom: 13,
          gap: 12,
        }}
      >
        <LedDot size={6} />
        <span style={{ color: "var(--ee-text)" }}>
          Currently filing Sydney
        </span>
      </div>

      {/* ═══════════════════ 6 · @ericescapes strip ═══════════════════ */}
      <InstaStrip />

      {/* ═══════════════════ 7 · SUBSCRIBE (footer comes from the shell) ═══════════════════ */}
      <SubscribeBar />

      {/* Archive intro + ambient layer (renders nothing; homepage only). */}
      <ArchiveIntro />
    </div>
  );
}
