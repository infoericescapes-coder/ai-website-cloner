/**
 * Diary-article markdown segmentation (article.md §2/§3).
 *
 * The prototype hand-authored an alternation of centred prose panels and
 * full-bleed photo breaks. Real posts are Markdown where every body image is a
 * standalone line `![alt](src)` (verified across all 70 posts — no inline or
 * mid-paragraph images). We derive the alternation from that structure:
 *
 *   - each run of prose between images -> one prose panel (rendered markdown)
 *   - each body image -> one full-bleed photo break
 *
 * Splitting the RAW markdown (rather than post-processing the react-markdown
 * AST) keeps ordering byte-exact and is robust to the client/server boundary.
 * ZERO content drift: prose text and image order are preserved verbatim; the
 * only thing dropped between segments is the blank-line whitespace that
 * separated block-level nodes anyway.
 */

export type ArticleSegment =
  | { kind: "prose"; markdown: string }
  | { kind: "image"; src: string; alt: string; caption: string; index: number };

/**
 * Matches a whole line that is exactly a single markdown image:
 * `![description](src)` or `![description](src "caption")`, with optional
 * surrounding whitespace. No post uses inline images, so this line-level test
 * is safe.
 *
 * The description is for Google and screen readers and never shows on the page.
 * Only the words in quotes do (Eric, 25 December 2026: "Hidden"). Escape Plan
 * reads the same line, so change both together.
 */
const IMAGE_LINE = /^\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+(?:"((?:\\.|[^"\\])*)"\s*|[^)]*))?\)\s*$/;

/** A file name says nothing about the photo, so it doesn't count as a description. */
const FILE_NAME = /\.(?:jpe?g|png|gif|webp|avif|heic|tiff?)$/i;

/** What a screen reader hears for a photo. */
export function photoAlt(photo: { alt: string; index: number }, title: string): string {
  const words = photo.alt.trim();
  return words && !FILE_NAME.test(words) ? words : `${title}, photo ${photo.index}`;
}

export function segmentArticle(markdown: string): ArticleSegment[] {
  const lines = markdown.split(/\r?\n/);
  const segments: ArticleSegment[] = [];
  let prose: string[] = [];
  let imageIndex = 0;

  const flushProse = () => {
    // Trim leading/trailing blank lines but keep interior structure intact.
    const text = prose.join("\n").replace(/^\n+/, "").replace(/\n+$/, "");
    if (text.trim().length > 0) {
      segments.push({ kind: "prose", markdown: text });
    }
    prose = [];
  };

  for (const line of lines) {
    const match = IMAGE_LINE.exec(line);
    if (match) {
      flushProse();
      imageIndex += 1;
      segments.push({
        kind: "image",
        alt: match[1] ?? "",
        src: match[2],
        caption: (match[3] ?? "").replace(/\\(["\\])/g, "$1").trim(),
        index: imageIndex,
      });
    } else {
      prose.push(line);
    }
  }
  flushProse();

  return segments;
}

/** Total body-image count — for "Frame NN/total" captions. */
export function countImages(segments: ArticleSegment[]): number {
  return segments.filter((s) => s.kind === "image").length;
}
