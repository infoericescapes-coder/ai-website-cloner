/**
 * Visitor stats helpers. Google Analytics loads only when
 * NEXT_PUBLIC_GA_ID is set (see components/v2/chrome/GoogleAnalytics.tsx), so
 * every call here is a no-op on localhost, previews and for ad-block users.
 */
declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Record<string, string>) => void;
  }
}

/** Counts a free pack signup. Send the pack only, never the name or email. */
export function trackSignup(pack: string): void {
  window.gtag?.("event", "generate_lead", { pack });
}
