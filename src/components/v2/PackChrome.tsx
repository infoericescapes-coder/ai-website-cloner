import type { CSSProperties, ReactNode } from "react";

/**
 * Shared furniture for the preset pages: text column, archive banner, envelope
 * sign-off and the bracketed panel. Same look as the local copies on
 * /visualdiary and /chaostocalm.
 */

const HAIRLINE = "1px solid rgba(242,239,230,0.13)";
const LABEL: CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: 12,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
};
const MUTED = "#8B8F86";
const DIM = "#666B60";

export function PackColumn({ style, children }: { style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="ee-gutter" style={{ maxWidth: 860, margin: "0 auto", ...style }}>
      {children}
    </div>
  );
}

function RegistryRow({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between" style={{ gap: 16 }}>
      <span style={{ ...LABEL, color: MUTED }}>{left}</span>
      <span style={{ ...LABEL, color: DIM }}>{right}</span>
    </div>
  );
}

export function ArchiveBanner({ file, cat }: { file: string; cat: string }) {
  return (
    <div style={{ marginTop: 40 }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          height: 26,
          background: "#12150F",
          borderTop: HAIRLINE,
          borderLeft: HAIRLINE,
          borderRight: HAIRLINE,
          padding: "0 24px 0 13px",
          clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 100%, 0 100%)",
        }}
      >
        <span style={{ ...LABEL, color: "rgba(242,239,230,0.6)", whiteSpace: "nowrap" }}>{file}</span>
      </div>
      <div style={{ borderTop: HAIRLINE, paddingTop: 14 }}>
        <RegistryRow left="Eric Escapes Archive" right={cat} />
      </div>
      <div style={{ height: 1, background: "rgba(242,239,230,0.09)", marginTop: 14 }} />
    </div>
  );
}

export function ArchiveEnvelope({ envelope }: { envelope: string }) {
  return (
    <div style={{ marginTop: 64, borderTop: HAIRLINE, paddingTop: 22 }}>
      <RegistryRow left="Eric Escapes" right={envelope} />
    </div>
  );
}

const EDGE = "1px solid rgba(242,239,230,0.45)";
const CORNERS: readonly CSSProperties[] = [
  { top: -1, left: -1, borderTop: EDGE, borderLeft: EDGE },
  { top: -1, right: -1, borderTop: EDGE, borderRight: EDGE },
  { bottom: -1, left: -1, borderBottom: EDGE, borderLeft: EDGE },
  { bottom: -1, right: -1, borderBottom: EDGE, borderRight: EDGE },
];

export function BracketPanel({ children }: { children: ReactNode }) {
  return (
    <div
      className="px-[22px] py-[30px] md:px-[60px] md:py-[52px]"
      style={{ position: "relative", background: "#0B0D0B", border: "1px solid rgba(242,239,230,0.08)" }}
    >
      {CORNERS.map((corner, i) => (
        <span
          key={i}
          aria-hidden
          style={{ position: "absolute", width: 14, height: 14, pointerEvents: "none", ...corner }}
        />
      ))}
      {children}
    </div>
  );
}
