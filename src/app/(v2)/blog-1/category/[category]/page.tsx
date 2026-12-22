import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import DiaryDeck from "@/components/v2/signal/DiaryDeck";
import { toCard } from "@/lib/diary-cards";

/**
 * Authoritative category archive names, taken verbatim from the live
 * sitemap (https://www.ericescapes.com/sitemap.xml). Case matters for SEO
 * parity (FujiFilm, Film Simulations). generateStaticParams returns
 * exactly these so the archive URLs match the live site 1:1.
 */
const CATEGORY_ARCHIVES = [
  "Diary",
  "Film Simulations",
  "FujiFilm",
  "Gear",
  "Guide",
  "Inspiration",
  "Lesson",
  "Photography",
  "Review",
  "Travel",
] as const;

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

// Off-list category slugs 404 instead of rendering a thin empty archive.
// Safe because generateStaticParams below enumerates every real archive.
export const dynamicParams = false;

export function generateStaticParams() {
  // The live sitemap encodes spaces as "+" (e.g. Film+Simulations). With
  // dynamicParams=false only these exact params resolve, so emit the "+" form
  // to match the sitemap 1:1 — otherwise the sitemap's multi-word archive URLs
  // 404. The page normalises "+" back to a space for matching/display.
  return CATEGORY_ARCHIVES.map((category) => ({
    category: category.replace(/ /g, "+"),
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  // '+' in the live URL encodes a space (e.g. Film+Simulations). decodeURIComponent
  // does NOT convert '+', so normalise it explicitly.
  const name = decodeURIComponent(category).replace(/\+/g, " ");
  return {
    title: `${name} stories and guides · ERIC ESCAPES`,
    description: `Photography stories and notes filed under ${name}.`,
  };
}

export default async function CategoryArchivePage({
  params,
}: CategoryPageProps) {
  const { category } = await params;
  // '+' in the live URL encodes a space (e.g. Film+Simulations); decodeURIComponent
  // leaves '+' intact, so normalise it before matching/displaying.
  const name = decodeURIComponent(category).replace(/\+/g, " ");

  // Matching: post frontmatter categories[] contains the name,
  // case-insensitively. getAllPosts() is already sorted newest-first.
  const posts = getAllPosts().filter((post) =>
    post.categories.some(
      (cat) => cat.toLowerCase() === name.toLowerCase(),
    ),
  );

  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top">
        <p className="eg-m">Category</p>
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
