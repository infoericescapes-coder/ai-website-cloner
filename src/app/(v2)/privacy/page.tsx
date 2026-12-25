import type { Metadata } from "next";

/** What the site counts and keeps. Update this whenever a stats or email tool changes. */
export const metadata: Metadata = {
  title: "Privacy · ERIC ESCAPES",
  description: "What ericescapes.com counts when you visit, what happens to your email address, and how to opt out.",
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
            Cloudflare Web Analytics counts page views and where people came from. It doesn’t use cookies.
          </p>
          <p>
            Google Analytics tells me a bit more, like which pages lead someone to sign up for a free preset pack. It
            uses cookies to tell one visit from the next, and it sends Google things like the page you’re on, your
            device and your rough location. If you’re in the EU, the EEA, the UK or Switzerland, those cookies are
            off. Google still gets a basic signal that a page was opened. The advertising features are off for everyone.
          </p>
          <p>
            Google explains what it does with the data in{" "}
            <a className="eg-link" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
              its own words
            </a>
            . Don’t want to be counted? Google has{" "}
            <a className="eg-link" href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
              a browser add-on
            </a>{" "}
            that switches it off.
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
