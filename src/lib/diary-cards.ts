import type { DiaryCard } from "@/components/v2/signal/DiaryDeck";
import type { PostSummary } from "@/lib/blog";
import { coverFocus } from "@/lib/cover-focus";
import { kindOf, postDay } from "@/lib/post-kind";

export const toCard = (p: PostSummary): DiaryCard => ({
  slug: p.slug,
  title: p.title,
  day: postDay(p.date),
  kind: kindOf(p),
  excerpt: p.excerpt,
  image: p.featured,
  focus: p.featured ? coverFocus(p.slug, p.featured) : undefined,
});
