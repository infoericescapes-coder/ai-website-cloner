import type { Metadata } from "next";

/** What the site counts and keeps. Update this whenever a stats or email tool changes. */
export const metadata: Metadata = {
  title: "Privacy · ERIC ESCAPES",
  description: "What ericescapes.com counts when you visit, and what happens to your email address.",
};

export default function PrivacyPage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <h1 className="eg-h1">What this site keeps</h1>
        <div className="eg-read" style={{ maxWidth: "62ch", marginTop: 36 }}>
          <p>I like knowing which posts and photos people actually look at. Here’s how I find out.</p>

          <h2 className="eg-h3" style={{ margin: "40px 0 14px" }}>Counting visits</h2>
          <p>
            I use Cloudflare Web Analytics. It counts page views, where people came from, and basics like country and
            browser. No cookies, no ads, and it doesn’t follow you to other sites.
          </p>

          <h2 className="eg-h3" style={{ margin: "40px 0 14px" }}>Your email address</h2>
          <p>
            If you sign up for a free pack, your email address (and your name, if you gave one) goes to MailerLite,
            the service that sends my emails. Every email has an unsubscribe link.
          </p>

          <h2 className="eg-h3" style={{ margin: "40px 0 14px" }}>Questions</h2>
          <p>
            Want to know what I’ve got on you, or want it gone? Email{" "}
            <a className="eg-link" href="mailto:info.ericescapes@gmail.com">
              info.ericescapes@gmail.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
