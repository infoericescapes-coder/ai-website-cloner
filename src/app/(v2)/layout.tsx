import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { designConfig } from "@/lib/design-config";
import Nav from "@/components/v2/Nav";
import Footer from "@/components/v2/Footer";
import ScrollProgress from "@/components/v2/chrome/ScrollProgress";
import GrainOverlay from "@/components/v2/chrome/GrainOverlay";
import BackdropDust from "@/components/v2/chrome/BackdropDust";
import GoogleAnalytics from "@/components/v2/chrome/GoogleAnalytics";

/**
 * design-v2 route-group layout — the DARK SHELL for the ericescapes.com
 * redesign.
 *
 * ─── ROUTE-GROUP MOVE MECHANICS ───────────────────────────────────────────
 * `(v2)` is a Next.js ROUTE GROUP: the parenthesised segment is organisational
 * only and does NOT appear in the URL. A page at `src/app/(v2)/about/page.tsx`
 * still serves `/about`. That is what lets us migrate pages one at a time
 * without changing a single public URL.
 *
 * To MIGRATE a page into the redesign:
 *   1. Move its folder from `src/app/<route>/` to `src/app/(v2)/<route>/`
 *      (e.g. `src/app/about/` -> `src/app/(v2)/about/`). The URL stays `/about`.
 *   2. Rebuild the page body against the ee-* tokens / v2 components.
 *   3. Delete the old copy. Two folders resolving the same path = a build-time
 *      route collision, so the OLD one must be gone before the app builds.
 *
 * Un-migrated pages stay under the ROOT layout (src/app/layout.tsx), which
 * keeps the old Poppins/Open Sans fonts, the light theme, the 20px root, and
 * the old Header/Footer. The two layouts never both wrap the same page, so the
 * light base and the dark shell coexist cleanly during the transition.
 *
 * NOTE: Next.js does not allow two root layouts. The ROOT layout keeps the
 * <html>/<body> tags; this group layout renders a scoped `.ee-root` wrapper
 * INSIDE that body (it does NOT emit its own <html>/<body>). The wrapper resets
 * font-size to 16px and paints the canvas bg (see globals.css .ee-root), so v2
 * pages don't inherit the 20px light base.
 *
 * FONT BINDING: the Space Grotesk `.variable` class lives on <html> in the
 * ROOT layout, NOT here. Tailwind emits the `@theme` token `--font-grotesk`
 * on `:root`, and its inner `var(--font-space-grotesk)` substitutes at `:root`
 * computed-value time — declaring the variable on this wrapper leaves the
 * `:root` token guaranteed-invalid and the font silently never applies
 * (`.ee-root` then inherits the old Open Sans). See the root layout comment.
 */

const OG = "/brand-v2/social/og-image-1200x630.png";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/brand-v2/logos/ee-favicon.svg", type: "image/svg+xml" },
      { url: "/brand-v2/logos/png/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand-v2/logos/png/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/brand-v2/logos/png/favicon-180.png",
  },
  openGraph: {
    images: [{ url: OG, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG],
  },
};

/**
 * Browser chrome colour for every v2 page. iOS Safari and Android Chrome tint
 * the status-bar strip and toolbar from theme-color (and the page canvas);
 * colorScheme tells the UA the page is dark before CSS loads. Canvas token
 * --ee-canvas. viewport-fit=cover is deliberately NOT set: the nav, the menu
 * and the intro's SKIP control do not pad for env(safe-area-inset-*), so the
 * page stays inside the safe area and the bars take the theme colour.
 */
export const viewport: Viewport = {
  themeColor: "#050605",
  colorScheme: "dark",
};

export default function V2Layout({ children }: { children: React.ReactNode }) {
  // Cloudflare Web Analytics beacon — env-gated so localhost / dev stays clean.
  // Until NEXT_PUBLIC_CF_BEACON_TOKEN is set in Netlify (production only), no beacon
  // renders (and no analytics request fires). `afterInteractive` is the Next 16
  // strategy for third-party beacons: loads after hydration, off the critical path.
  const cfBeaconToken = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
  // Google Analytics works the same way: no ID, no Google request.
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <div className="ee-root">
      {cfBeaconToken && (
        <Script
          id="cf-web-analytics"
          strategy="afterInteractive"
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: cfBeaconToken, spa: true })}
        />
      )}
      {gaId && <GoogleAnalytics id={gaId} />}
      {/* Backdrop canvas z-0 (gated: mobile + reduced-motion static) */}
      <BackdropDust mode={designConfig.backdrop} atmosphere={designConfig.atmosphere} />
      {/* Scroll progress z-45 */}
      <ScrollProgress />
      {/* Grain + scan overlays z-89/90 — gated on grain prop */}
      {designConfig.grain && <GrainOverlay />}

      <div style={{ position: "relative", zIndex: 1 }}>
        <Nav />
        <main style={{ animation: "eeViewIn 0.3s ease both" }}>{children}</main>
        <Footer />
      </div>
    </div>
  );
}
