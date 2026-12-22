import Image from "next/image";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import Reveal from "@/components/v2/chrome/Reveal";
import type { ArticleSegment } from "@/lib/article-segments";
import { photoSize } from "@/lib/photo-size";

/**
 * Article body: one reading column, photos at the column's width, in the order
 * Eric wrote them. Text and photo order come straight from the markdown
 * (article-segments.ts), nothing is added or moved.
 *
 * Photos go through the image optimiser at their true shape, so a 10 MB
 * original reaches a phone as a few hundred KB and the page does not jump while
 * it loads. GIFs are left alone so they keep moving. A caption shows only when
 * the author wrote alt text.
 */
const isGif = (src: string) => /\.gif($|\?)/i.test(src);

const proseComponents: Components = {
  img: ({ src, alt }) =>
    typeof src === "string" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} loading="lazy" className="eg-photo" />
    ) : null,
};

export type ArticlePhoto = { src: string; alt: string; index: number };

export default function ArticleBody({ segments, title, shotOf }: { segments: ArticleSegment[]; title: string; shotOf: Map<number, number> }) {
  return (
    <div className="eg-art ee-article-panel">
      {segments.map((seg, i) => {
        if (seg.kind === "prose") {
          return (
            <Reveal key={i} className="ee-article-prose eg-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={proseComponents}>
                {seg.markdown}
              </ReactMarkdown>
            </Reveal>
          );
        }
        const label = seg.alt.trim();
        const alt = label || `${title}, photo ${seg.index}`;
        const { w, h } = photoSize(seg.src);
        const shot = shotOf.get(seg.index);
        return (
          <Reveal key={i} as="figure" className="eg-fig">
            {shot === undefined || !seg.src.startsWith("/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={seg.src} alt={alt} loading="lazy" width={w} height={h} className="eg-photo" />
            ) : (
              <button type="button" data-shot={shot} aria-label={`Open full screen: ${alt}`}>
                <Image src={seg.src} alt={alt} width={w} height={h} loading="lazy" sizes="(max-width: 760px) 100vw, 720px" className="eg-photo" />
              </button>
            )}
            {label ? <figcaption className="eg-m">{label}</figcaption> : null}
          </Reveal>
        );
      })}
    </div>
  );
}

export { isGif };
