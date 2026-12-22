import focus from "../../content/cover-focus.json";
import { photoSize } from "@/lib/photo-size";

/**
 * How far down the photo a wide crop should look, so covers keep their subject.
 * Add a post to content/cover-focus.json when its cover crops badly. Without an
 * entry, tall photos look a third of the way down and wide ones at the middle.
 */
export function coverFocus(slug: string, cover: string): string {
  const y = (focus as Record<string, string>)[slug];
  if (y) return `50% ${y}`;
  const { w, h } = photoSize(cover);
  return h > w ? "50% 30%" : "50% 50%";
}
