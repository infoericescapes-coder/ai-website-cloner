import Script from "next/script";

/** EU and EEA countries, plus the UK and Switzerland. No analytics cookies there. */
const NO_COOKIE_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV",
  "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

const AD_DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };

/**
 * Google Analytics 4, with every advertising feature off. The consent defaults
 * must stay ahead of `config`, or Google ignores them and sets cookies anyway.
 * Page changes inside the site are counted by GA4's own history tracking.
 */
export default function GoogleAnalytics({ id }: { id: string }) {
  const init = [
    "window.dataLayer=window.dataLayer||[];",
    "function gtag(){dataLayer.push(arguments);}",
    "window.gtag=gtag;",
    `gtag('consent','default',${JSON.stringify({ ...AD_DENIED, analytics_storage: "granted" })});`,
    `gtag('consent','default',${JSON.stringify({ ...AD_DENIED, analytics_storage: "denied", region: NO_COOKIE_REGIONS })});`,
    "gtag('js',new Date());",
    `gtag('config',${JSON.stringify(id)},{allow_google_signals:false,allow_ad_personalization_signals:false});`,
  ].join("");

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
      <Script
        id="ga-tag"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
      />
    </>
  );
}
