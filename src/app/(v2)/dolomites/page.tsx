import type { Metadata } from "next";
import GalleryV2 from "@/components/v2/GalleryV2";
import { GALLERIES } from "@/lib/galleries";
import { resolveGalleryMeta } from "@/lib/gallery-meta";
import { designConfig } from "@/lib/design-config";

export const metadata: Metadata = {
  title: "Dolomites · ERIC ESCAPES",
};

const SLUG = "dolomites";
const LOCATION_NAME = "Dolomites";

export default function DolomitesPage() {
  const meta = resolveGalleryMeta(SLUG, LOCATION_NAME);
  return (
    <GalleryV2
      slug={SLUG}
      images={GALLERIES[SLUG].photos}
      place={meta.name}
      code={meta.code}
      coords={meta.coords}
      years={meta.years}
      columns={designConfig.galleryColumns}
      frames={designConfig.frames}
    />
  );
}
