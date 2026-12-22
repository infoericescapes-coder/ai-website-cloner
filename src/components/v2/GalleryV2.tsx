import PlaceGallery from "@/components/v2/signal/PlaceGallery";
import SubscribeBar from "@/components/v2/SubscribeBar";
import type { Frame } from "@/components/v2/signal/frame";
import { photoSize } from "@/lib/photo-size";
import { hiddenFrameFor } from "@/lib/places";

/**
 * GalleryV2: the location gallery used by all 17 gallery routes.
 *
 * Server component. It takes its photos from the page (lib/galleries.ts), reads
 * each photo's true shape at build time, and hands over to PlaceGallery for the
 * 3D ring, the full view and the grid.
 */
export type GalleryImage = {
  src: string;
  alt: string;
};

type GalleryV2Props = {
  /** Route name, e.g. "japan". Finds the hidden frame, whichever photo is first. */
  slug: string;
  images: GalleryImage[];
  /** Display place name, e.g. "JAPAN" (rendered uppercase). */
  place: string;
  /** ISO-ish code for the meta line, e.g. "JPN". Mapped places only. */
  code?: string;
  /** Coordinate string, e.g. "35.68°N 139.69°E". NEVER invented. */
  coords?: string;
  /** Year range, e.g. "2023–2026". */
  years?: string;
  /** Desktop masonry columns (2-4). Defaults to 3. */
  columns?: number;
  /** Kept so existing pages compile; frames are always clean photos now. */
  frames?: "full-bleed" | "mounted";
};

export default function GalleryV2({ slug, images, place, code, coords, years, columns = 3 }: GalleryV2Props) {
  const name = place.toUpperCase();
  const frames: Frame[] = images.map((im, i) => ({ src: im.src, alt: im.alt, n: i + 1, ...photoSize(im.src) }));
  const extra = hiddenFrameFor(slug);
  const hidden: Frame | null = extra
    ? { src: extra, alt: `${place} hidden frame`, n: images.length + 1, latent: true, ...photoSize(extra) }
    : null;

  return (
    <div className="eg-page">
      <header className="eg-wrap eg-placehead">
        <h1 className="eg-h1">{name}</h1>
        <p className="eg-m">
          {code || coords ? (
            <>
              {[code, coords].filter(Boolean).join(" ")}
              <br />
            </>
          ) : null}
          {[years, `${images.length} frames`].filter(Boolean).join(", ")}
        </p>
      </header>
      <PlaceGallery frames={frames} hidden={hidden} place={name} slug={slug} columns={columns} />
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
