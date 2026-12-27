import layouts from "../../content/post-layout.json";

/**
 * Switches for one post's page, kept by slug in content/post-layout.json.
 *
 *   topStrip: false    leaves off the strip of four photos a gear post opens with
 *   wholeCover: true   shows the whole cover photo, for one the wide crop cuts into
 *
 * A post with no entry keeps the usual page.
 */
export type PostLayout = { topStrip?: boolean; wholeCover?: boolean };

export function postLayout(slug: string): PostLayout {
  return (layouts as Record<string, PostLayout>)[slug] ?? {};
}
