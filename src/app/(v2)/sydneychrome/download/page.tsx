import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/v2/chrome/Reveal";
import { ArchiveBanner, BracketPanel, PackColumn } from "@/components/v2/PackChrome";

/**
 * Where the Sydney Chrome confirmation email lands. The address is set on the
 * MailerLite form, so don't move this page without changing it there too.
 */
export const metadata: Metadata = {
  title: "Download Sydney Chrome · ERIC ESCAPES",
  robots: { index: false, follow: true },
};

const MUTED = "#8B8F86";
const INK = "#F2EFE6";

export default function SydneyChromeDownloadPage() {
  return (
    <PackColumn style={{ position: "relative", zIndex: 1, paddingTop: 64, paddingBottom: 120 }}>
      <Reveal>
        <ArchiveBanner file="FILE · EE-03" cat="CAT. EE-SYD-03" />
        <h1 className="eg-h1 eg-pack-h" style={{ margin: "26px 0 36px" }}>
          Sydney Chrome is yours
        </h1>
        <BracketPanel>
          <p className="eg-read" style={{ margin: 0, color: INK, maxWidth: "62ch" }}>
            Thanks for confirming. Grab the preset here, then have a look at the
            guide. It covers installing it, and more to the point, how to
            actually use it.
          </p>
          <div className="eg-btns">
            <a href="/downloads/sydney-chrome.zip" download className="eg-btn">
              Download Sydney Chrome
            </a>
            <a href="https://ericescapes.com.au/sydneychromeguide/" className="eg-btn is-quiet">
              Read the guide
            </a>
          </div>
        </BracketPanel>
        <p className="eg-read" style={{ margin: "36px 0 0", color: MUTED, maxWidth: "62ch" }}>
          Want more looks after this one? The{" "}
          <Link href="/visualdiary" className="eg-link">
            Visual Diary Collection
          </Link>{" "}
          is free too.
        </p>
      </Reveal>
    </PackColumn>
  );
}
