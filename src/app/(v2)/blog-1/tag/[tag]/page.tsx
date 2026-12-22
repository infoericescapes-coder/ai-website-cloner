import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import DiaryDeck from "@/components/v2/signal/DiaryDeck";
import { toCard } from "@/lib/diary-cards";

/**
 * Authoritative tag archive names, taken verbatim from the live sitemap
 * (https://www.ericescapes.com/sitemap.xml). Case matters for SEO parity
 * (FujiFilm, iPad, iPadOS). generateStaticParams returns exactly these so
 * the archive URLs match the live site 1:1 — including names with no
 * matching posts, which render an empty state so the URL still exists.
 */
const TAG_ARCHIVES = [
  "Film Simulations",
  "FujiFilm",
  "Gear",
  "Guide",
  "Inspiration",
  "Journal",
  "Lesson",
  "Photography",
  "Review",
  "Story",
  "iPad",
  "iPadOS",
] as const;

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

// Off-list tag slugs 404 instead of rendering a thin empty archive.
// Safe because generateStaticParams below enumerates every real archive.
export const dynamicParams = false;

export function generateStaticParams() {
  // The live sitemap encodes spaces as "+" (e.g. Film+Simulations). With
  // dynamicParams=false only these exact params resolve, so emit the "+" form
  // to match the sitemap 1:1 — otherwise the sitemap's multi-word archive URLs
  // 404. The page normalises "+" back to a space for matching/display.
  return TAG_ARCHIVES.map((tag) => ({ tag: tag.replace(/ /g, "+") }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  // '+' in the live URL encodes a space (e.g. Film+Simulations). decodeURIComponent
  // does NOT convert '+', so normalise it explicitly.
  const name = decodeURIComponent(tag).replace(/\+/g, " ");
  return {
    title: `Posts tagged ${name} · ERIC ESCAPES`,
    description: `Photography stories and notes tagged ${name}.`,
  };
}

export default async function TagArchivePage({ params }: TagPageProps) {
  const { tag } = await params;
  // '+' in the live URL encodes a space (e.g. Film+Simulations); decodeURIComponent
  // leaves '+' intact, so normalise it before matching/displaying.
  const name = decodeURIComponent(tag).replace(/\+/g, " ");

  // Matching: post frontmatter tags[] contains the name, case-insensitively.
  // getAllPosts() is already sorted newest-first.
  const posts = getAllPosts().filter((post) =>
    post.tags.some(
      (t) => t.toLowerCase() === name.toLowerCase(),
    ),
  );

  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <p className="eg-m">Tag</p>
        <h1 className="eg-h1 is-big eg-arthead eg-archive">{name}</h1>
        {posts.length ? <DiaryDeck cards={posts.map(toCard)} /> : <p>No entries yet.</p>}
        <p>
          <Link href="/blog-1" className="eg-link">
            All entries
          </Link>
        </p>
      </div>
    </div>
  );
}
