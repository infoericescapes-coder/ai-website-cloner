"use client";

import { useRef, type ReactNode } from "react";
import type { Frame } from "./frame";
import { openFullView } from "./full-view";

/** Wraps an article. Any button with data-shot opens that photo full screen, in the set named by data-set. */
export default function ArticleViewer({ sets, title, children }: { sets: Record<string, Frame[]>; title: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement | null>(null);
  return (
    <div
      ref={root}
      onClick={(e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>("[data-shot]");
        if (!b || !root.current?.contains(b)) return;
        const frames = sets[b.dataset.set ?? "body"];
        if (frames?.length) openFullView({ frames, index: Number(b.dataset.shot) || 0, label: title, total: frames.length });
      }}
    >
      {children}
    </div>
  );
}
