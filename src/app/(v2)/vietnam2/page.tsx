import type { Metadata } from "next";
import GalleryV2 from "@/components/v2/GalleryV2";
import { GALLERIES } from "@/lib/galleries";
import { resolveGalleryMeta } from "@/lib/gallery-meta";
import { designConfig } from "@/lib/design-config";

export const metadata: Metadata = {
  title: "Vietnam 2 · ERIC ESCAPES",
};

const SLUG = "vietnam2";
const LOCATION_NAME = "Vietnam 2";

export default function Vietnam2Page() {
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
