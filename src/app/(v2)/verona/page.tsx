import type { Metadata } from "next";
import GalleryV2 from "@/components/v2/GalleryV2";
import { GALLERIES } from "@/lib/galleries";
import { resolveGalleryMeta } from "@/lib/gallery-meta";
import { designConfig } from "@/lib/design-config";

export const metadata: Metadata = {
  title: "Verona · ERIC ESCAPES",
  description: "Street and travel photography from Verona, Italy.",
};

const SLUG = "verona";
const LOCATION = "Verona";

export default function VeronaPage() {
  const meta = resolveGalleryMeta(SLUG, LOCATION);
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
