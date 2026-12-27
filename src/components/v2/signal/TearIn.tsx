"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { tear, tearOnSight } from "./glitch";

/** Glitches the photos inside it in, once: straight away for a cover, or as each comes into view. */
export default function TearIn({
  children,
  className,
  now = false,
  style,
}: {
  children: ReactNode;
  className?: string;
  now?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const imgs = ref.current?.querySelectorAll("img");
    if (!imgs) return;
    if (!now) return tearOnSight(imgs);
    imgs.forEach((i) => tear(i, true));
  }, [now]);
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
