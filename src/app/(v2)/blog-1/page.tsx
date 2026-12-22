import type { Metadata } from "next";
import DiaryDeck from "@/components/v2/signal/DiaryDeck";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { getAllPosts } from "@/lib/blog";
import { toCard } from "@/lib/diary-cards";
import { POST_KINDS } from "@/lib/post-kind";

/**
 * Visual Diaries index, STATICALLY generated.
 *
 * HISTORY (2026-07-08): when this route read ?page= on the server it became
 * dynamic, and Netlify's serverless copy served a stale post list: a new CMS
 * post had its own page but never appeared here. Keep it static. The filter,
 * "show more" and old ?page= links are all handled in the browser (DiaryDeck).
 */
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Photography Blog · ERIC ESCAPES",
  description: "Street and travel photography stories, visual diaries, and gear notes from the road.",
};

export default function BlogIndexPage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <h1 className="eg-h1 is-big">Visual diaries</h1>
        <DiaryDeck cards={getAllPosts().map(toCard)} kinds={POST_KINDS} />
      </div>
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
