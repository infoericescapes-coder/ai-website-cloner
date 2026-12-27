import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody, { isGif } from "@/components/v2/blog/ArticleBody";
import ArticleViewer from "@/components/v2/signal/ArticleViewer";
import PhotoRing from "@/components/v2/signal/PhotoRing";
import TearIn from "@/components/v2/signal/TearIn";
import type { Frame } from "@/components/v2/signal/frame";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { photoAlt, segmentArticle } from "@/lib/article-segments";
import { describePost, getAllPosts, getAllSlugs, getPostBySlug } from "@/lib/blog";
import { gearForPost } from "@/lib/gear";
import { noBreak } from "@/lib/no-break";
import { coverFocus } from "@/lib/cover-focus";
import { photoSize, samePhoto } from "@/lib/photo-size";
import { kindOf, postDay } from "@/lib/post-kind";
import { postLayout } from "@/lib/post-layout";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

const SITE = "https://www.ericescapes.com";

// Every post is built ahead of time, so an unknown address is a plain 404 and
// never makes the server render or store anything.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post not found · ERIC ESCAPES" };

  // Posts that share a title get their date added, for search results only.
  const twin = getAllPosts().some((p) => p.slug !== post.slug && p.title === post.title);
  const when = twin ? postDay(post.date) : "";
  const description = describePost(post);
  return {
    title: `${post.title}${when ? ` (${when})` : ""} · ERIC ESCAPES`,
    description,
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.date || undefined,
      images: post.featured ? [post.featured] : undefined,
    },
  };
}

const toFrames = (list: { src: string; alt: string }[]): Frame[] => list.map((p, i) => ({ ...p, n: i + 1, ...photoSize(p.src) }));

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const kind = kindOf(post);
  const day = postDay(post.date);
  const all = segmentArticle(post.content);

  // The cover opens the page, so when the text also starts with that same photo
  // it is not shown twice in a row. Deeper in the article it stays put.
  const firstPhoto = all.findIndex((s) => s.kind === "image");
  const first = all[firstPhoto];
  const repeats = firstPhoto >= 0 && firstPhoto <= 2 && first?.kind === "image" && !!post.featured && samePhoto(first.src, post.featured);
  const segments = repeats ? all.filter((_, i) => i !== firstPhoto) : all;

  const photos = segments.flatMap((s) =>
    s.kind === "image" && s.src.startsWith("/") && !isGif(s.src)
      ? [{ src: s.src, alt: photoAlt(s, post.title), index: s.index }]
      : [],
  );
  const shotOf = new Map(photos.map((p, i) => [p.index, i]));
  const body = toFrames(photos.map(({ src, alt }) => ({ src, alt })));

  // Gear reviews lead with photos: the ones taken with that piece of kit when
  // we have them, otherwise the review's own.
  const gear = kind === "Gear" ? gearForPost(post.slug) : undefined;
  const taken = gear?.samples.length ? toFrames(gear.samples.map((src, i) => ({ src, alt: `Shot on ${gear.short}, photo ${i + 1}` }))) : null;
  const ring = kind === "Gear" ? (taken ?? (body.length >= 5 ? body : null)) : null;
  // One post can leave the strip off, or show its cover whole (content/post-layout.json).
  const layout = postLayout(post.slug);
  const top = layout.topStrip === false ? null : (ring?.slice(0, 4) ?? null);
  const whole = layout.wholeCover && post.featured ? photoSize(post.featured) : null;
  const set = taken ? "taken" : "body";

  // Newest first, so the older neighbour is the next one along.
  const posts = getAllPosts();
  const at = posts.findIndex((p) => p.slug === post.slug);
  const older = posts[at + 1] ?? null;
  const newer = at > 0 ? posts[at - 1] : null;

  const url = `${SITE}/blog-1/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: describePost(post),
    datePublished: post.date || undefined,
    image: post.featured ? [new URL(post.featured, SITE).href] : undefined,
    mainEntityOfPage: url,
    url,
    author: { "@type": "Person", name: "Eric", url: `${SITE}/about` },
    publisher: { "@type": "Organization", name: "Eric Escapes", url: SITE },
  };

  return (
    <article className="eg-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ArticleViewer sets={{ body, ...(taken ? { taken } : {}) }} title={post.title}>
        <header className="eg-wrap eg-top">
          <p className="eg-m">{[kind, day].filter(Boolean).join(", ")}</p>
          <h1 className="eg-h1 is-big eg-arthead">{noBreak(post.title)}</h1>
          {top ? (
            <>
              <div className="eg-shots">
                {top.map((f, i) => (
                  <button key={f.src} type="button" data-shot={i} data-set={set} aria-label={`Open full screen: ${f.alt}`}>
                    <Image src={f.src} alt={f.alt} fill sizes="(max-width: 760px) 25vw, 24vw" />
                  </button>
                ))}
              </div>
              <p className="eg-m eg-shotline">
                <b>{gear && taken ? `Shot on ${gear.short}.` : "From this review."}</b> Tap one, or{" "}
                <Link href="/sydney2" className="eg-link">
                  see the Sydney gallery
                </Link>
              </p>
            </>
          ) : null}
        </header>
        {post.featured ? (
          <TearIn now className={whole ? "eg-cover is-whole" : "eg-cover"} style={whole ? { aspectRatio: `${whole.w} / ${whole.h}` } : undefined}>
            <Image src={post.featured} alt={`${post.title}, cover photo`} fill priority sizes="100vw" style={{ objectPosition: coverFocus(post.slug, post.featured) }} />
          </TearIn>
        ) : null}
        <div className="eg-wrap">
          <ArticleBody segments={segments} title={post.title} shotOf={shotOf} />
          <p className="eg-m eg-sign">Eric</p>
        </div>
      </ArticleViewer>

      {ring ? (
        <section className="eg-sec">
          <div className="eg-wrap">
            <h2 className="eg-h2 eg-ringhead">{gear && taken ? `Shot on ${gear.short}` : "Photos from this review"}</h2>
          </div>
          <PhotoRing frames={ring} label={gear && taken ? gear.name : post.title} total={ring.length} />
        </section>
      ) : null}

      {kind === "Gear" ? (
        <section className="eg-wrap eg-sec eg-bag">
          <div className="eg-bag-ph">
            <Image
              src={gear?.photo || "/images/blog/this-camera-is-not-for-you/07.jpg"}
              alt={gear ? gear.name : "Eric’s kit laid out"}
              fill
              sizes="(max-width: 760px) 100vw, 44vw"
            />
          </div>
          <div>
            <h2 className="eg-h2">{gear ? "It’s still in the bag" : "What I carry now"}</h2>
            <p>{gear?.still || "The kit changes. This is what’s in the bag today."}</p>
            <Link className="eg-btn" href="/my-gear">
              See my kit
            </Link>
          </div>
        </section>
      ) : null}

      <nav className="eg-wrap eg-sec eg-nextprev" aria-label="More diaries">
        {older ? (
          <Link href={`/blog-1/${older.slug}`}>
            <span className="eg-m">Older</span>
            <span className="eg-h3">{noBreak(older.title)}</span>
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={`/blog-1/${newer.slug}`}>
            <span className="eg-m">Newer</span>
            <span className="eg-h3">{noBreak(newer.title)}</span>
          </Link>
        ) : null}
      </nav>
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </article>
  );
}
