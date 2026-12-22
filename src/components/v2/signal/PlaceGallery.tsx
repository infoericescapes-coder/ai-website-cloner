"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { startGalleryRenderIn } from "@/components/v2/intro/gallery-render-in";
import type { Frame } from "./frame";
import PhotoRing, { type PhotoRingHandle } from "./PhotoRing";
import { ear } from "./sound";

/** Puts each photo in the shortest column so far: the page reads left to right and ends level. */
function columnsFor(frames: Frame[], n: number): number[] {
  const tall = Array.from({ length: n }, () => 0);
  return frames.map((f) => {
    const c = tall.indexOf(Math.min(...tall));
    tall[c] += f.h / f.w + 0.03;
    return c + 1;
  });
}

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

  const wide = useMemo(() => columnsFor(frames, columns), [frames, columns]);
  const slim = useMemo(() => columnsFor(frames, 2), [frames]);

  useEffect(() => (grid.current ? startGalleryRenderIn(grid.current) : undefined), []);

  return (
    <>
      <PhotoRing ref={ring} frames={inRing} label={place} total={frames.length} slug={hidden ? slug : undefined} />
      <section className="eg-wrap eg-sec" aria-label={`All ${place} frames`}>
        <h2 className="eg-h2">All frames</h2>
        <div className="eg-gridbox">
        <div ref={grid} className="eg-grid" style={{ "--n": columns } as CSSProperties}>
          {frames.map((f, i) => (
            <button
              key={f.src}
              type="button"
              className="ee-frame eg-frame"
              style={{ "--c": wide[i], "--c2": slim[i], "--r": f.h / f.w } as CSSProperties}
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
        </div>
      </section>
    </>
  );
}
