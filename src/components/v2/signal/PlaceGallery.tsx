"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { startGalleryRenderIn } from "@/components/v2/intro/gallery-render-in";
import type { Frame } from "./frame";
import PhotoRing, { type PhotoRingHandle } from "./PhotoRing";
import { ear } from "./sound";

/**
 * A place: the ring first, then every frame on one page. The grid keeps the
 * live site's code render on scroll-down (gallery-render-in.ts, unchanged).
 */
export default function PlaceGallery({
  frames,
  hidden,
  place,
  slug,
  columns,
}: {
  frames: Frame[];
  hidden: Frame | null;
  place: string;
  slug?: string;
  columns: number;
}) {
  const ring = useRef<PhotoRingHandle | null>(null);
  const grid = useRef<HTMLDivElement | null>(null);
  const inRing = useMemo(() => (hidden ? [...frames, hidden] : frames), [frames, hidden]);

  useEffect(() => (grid.current ? startGalleryRenderIn(grid.current) : undefined), []);

  return (
    <>
      <PhotoRing ref={ring} frames={inRing} label={place} total={frames.length} slug={hidden ? slug : undefined} />
      <section className="eg-wrap eg-sec" aria-label={`All ${place} frames`}>
        <h2 className="eg-h2">All frames</h2>
        <div ref={grid} className="ee-masonry eg-grid" data-cols={columns}>
          {frames.map((f, i) => (
            <button
              key={f.src}
              type="button"
              className="ee-frame eg-frame"
              aria-label={`Open frame ${f.n}: ${f.alt}`}
              onClick={() => {
                ear("look");
                ring.current?.open(i);
              }}
            >
              <span className="eg-frame-in">
                <Image src={f.src} alt={f.alt} width={f.w} height={f.h} loading="lazy" sizes="(max-width: 760px) 50vw, 33vw" />
                <span aria-hidden className="ee-frame-fx eg-fill">
                  <span className="ee-frame-crt eg-fill eg-crt" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
