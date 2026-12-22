"use client";

import { useRouter } from "next/navigation";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { addFound, readFound } from "./found";
import { pad, type Frame } from "./frame";
import { startFlatRing } from "./flat-ring";
import { startRing, type RingApi } from "./ring3d";

export type PhotoRingHandle = { open: (i: number) => void };

/** The 3D ring with its three controls. Signposts (frames with href) go somewhere instead of opening. */
export default function PhotoRing({
  frames,
  label,
  total,
  slug,
  ref,
}: {
  frames: Frame[];
  label: string;
  /** The number the visitor sees, which leaves the hidden frame out. */
  total: number;
  /** Place id: remembers whether its hidden frame has been recovered. */
  slug?: string;
  ref?: Ref<PhotoRingHandle>;
}) {
  const router = useRouter();
  const room = useRef<HTMLDivElement | null>(null);
  const pos = useRef<HTMLSpanElement | null>(null);
  const api = useRef<RingApi | null>(null);
  const [flat, setFlat] = useState(false);
  const signposts = frames.some((f) => f.href);
  const first = frames[0];

  useImperativeHandle(ref, () => ({ open: (i) => api.current?.open(i) }), []);

  useEffect(() => {
    if (!room.current || !pos.current || !frames.length) return;
    const got = slug ? readFound().includes(slug) : false;
    const options = {
      room: room.current,
      pos: pos.current,
      frames: got ? frames.map((f) => (f.latent ? { ...f, found: true } : f)) : frames,
      label,
      total,
      onFound: () => slug && addFound(slug),
      onGo: (href: string) => router.push(href),
      onLost: () => setFlat(true),
    };
    const ring = (flat ? null : startRing(options)) ?? startFlatRing(options);
    api.current = ring;
    return () => {
      ring.stop();
      api.current = null;
    };
  }, [frames, label, total, slug, flat, router]);

  return (
    <section className="eg-vw" aria-label={`${label}, photo viewer`}>
      <div ref={room} className="eg-room" tabIndex={0} role="group" aria-roledescription="carousel" aria-label={`${label} photos. Use the left and right arrow keys.`} />
      <div className="eg-say">
        <span ref={pos} className="eg-pos" aria-live="polite" suppressHydrationWarning>
          {first ? <b>{first.name ?? `Frame ${pad(first.n)}`}</b> : null}
        </span>
        <span className="eg-say-btns">
          <button type="button" onClick={() => api.current?.step(-1)}>
            prev
          </button>
          <button type="button" onClick={() => api.current?.step(1)}>
            next
          </button>
          {signposts ? null : (
            <button type="button" className="eg-full" onClick={() => api.current?.full()}>
              full screen
            </button>
          )}
        </span>
      </div>
    </section>
  );
}
