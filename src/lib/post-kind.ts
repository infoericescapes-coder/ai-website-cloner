import type { PostSummary } from "@/lib/blog";

/** The three shelves on the diaries page. Worked out from the CMS categories, so nothing new to fill in. */
export type PostKind = "Gear" | "Visual diary" | "Notes";
export const POST_KINDS: PostKind[] = ["Gear", "Visual diary", "Notes"];

export function kindOf(post: Pick<PostSummary, "title" | "slug" | "categories">): PostKind {
  const has = (...names: string[]) => post.categories.some((c) => names.includes(c.toLowerCase()));
  if (has("gear", "review")) return "Gear";
  if (has("diary", "visual diary", "travel") || /visual diary/i.test(post.title)) return "Visual diary";
  if (!post.categories.length && /travel kit|\breview\b|\bmm\b.*f\/?\d/i.test(post.title)) return "Gear";
  return "Notes";
}

/** "14 Jan 2025". Empty when the date cannot be read. */
export function postDay(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
