import type { Metadata } from "next";
import GalleryV2 from "@/components/v2/GalleryV2";
import { GALLERIES } from "@/lib/galleries";
import { resolveGalleryMeta } from "@/lib/gallery-meta";
import { designConfig } from "@/lib/design-config";

export const metadata: Metadata = {
  title: "Sapphire Coast · ERIC ESCAPES",
  description: "Street and travel photography from the Sapphire Coast, NSW.",
};

const SLUG = "sapphirecoast";
const LOCATION = "Sapphire Coast";

export default function SapphireCoastPage() {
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
