import placeData from "../../docs/design-v2/place-data.json";
import hiddenFrames from "../../content/hidden-frames.json";
import { frameCount } from "@/lib/galleries";

/** The six places on the homepage, in order, and which of them hide a frame. */
export type Place = {
  slot: string;
  name: string;
  route: string;
  code: string;
  coords: string;
  years: string;
  /** Counted from the place's own gallery list, never typed. */
  frames: number;
  pos: string;
};

export const PLACES: Place[] = placeData.reconciled_final.primary_tiles.map((tile) => ({
  ...tile,
  frames: frameCount(tile.route),
}));

export const PLACE_COVER: Record<string, string> = {
  "/sydney2": "/images/home/hero-sydneyopera.jpg",
  "/japan": "/images/home/shibuya-night.jpg",
  "/vietnam": "/images/home/saigon-district10.jpg",
  "/austria": "/images/home/hallstatt-morning.jpg",
  "/italy1": "/images/home/venice.jpg",
  "/hongkong": "/images/gallery/hongkong/cover.jpg",
};

const HIDDEN = hiddenFrames as Record<string, string>;

export const hiddenFrameFor = (slug: string): string | null => {
  const src = HIDDEN[slug];
  return typeof src === "string" && src.startsWith("/") ? src : null;
};

/** What the footer needs: names and routes, plus which places hide a frame. */
export const FOOTER_PLACES = PLACES.map((p) => ({
  name: p.name,
  route: p.route,
  hidden: hiddenFrameFor(p.route.slice(1)) !== null,
}));
