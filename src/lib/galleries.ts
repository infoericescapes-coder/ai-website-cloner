import type { GalleryImage } from "@/components/v2/GalleryV2";
import austria from "../../content/galleries/austria.json";
import cenycoast from "../../content/galleries/cenycoast.json";
import dolomites from "../../content/galleries/dolomites.json";
import hallstatt from "../../content/galleries/hallstatt.json";
import hongkong from "../../content/galleries/hongkong.json";
import italy1 from "../../content/galleries/italy1.json";
import japan from "../../content/galleries/japan.json";
import kosciuszko25 from "../../content/galleries/kosciuszko-25.json";
import melbourne from "../../content/galleries/melbourne.json";
import salzburg from "../../content/galleries/salzburg.json";
import sapphirecoast from "../../content/galleries/sapphirecoast.json";
import slovenia from "../../content/galleries/slovenia.json";
import sydney from "../../content/galleries/sydney.json";
import sydney2 from "../../content/galleries/sydney2.json";
import verona from "../../content/galleries/verona.json";
import vietnam from "../../content/galleries/vietnam.json";
import vietnam2 from "../../content/galleries/vietnam2.json";

/**
 * Every gallery's photos, in the order they are shown, keyed by route.
 *
 * To add, remove or reorder photos, edit content/galleries/<route>.json only:
 * the gallery page, its frame count and the homepage counts all follow. A list
 * names its photos rather than reading the folder, because some folders hold
 * files that are not gallery photos (covers, stray thumbnails).
 *
 * scripts/check-galleries.mjs checks every list before each build. Keep file
 * reads out of this module: they would pack the photos into the server function.
 */
export const GALLERIES = {
  austria,
  cenycoast,
  dolomites,
  hallstatt,
  hongkong,
  italy1,
  japan,
  "kosciuszko-25": kosciuszko25,
  melbourne,
  salzburg,
  sapphirecoast,
  slovenia,
  sydney,
  sydney2,
  verona,
  vietnam,
  vietnam2,
} satisfies Record<string, { photos: GalleryImage[] }>;

/** How many photos a route's gallery shows. Stops the build if the route has no gallery. */
export function frameCount(route: string): number {
  const gallery = Object.entries(GALLERIES).find(([slug]) => `/${slug}` === route)?.[1];
  if (!gallery) throw new Error(`No gallery list for ${route}. Add it to src/lib/galleries.ts.`);
  return gallery.photos.length;
}
