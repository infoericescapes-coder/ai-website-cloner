import Link from "next/link";
import FooterSignal from "./signal/FooterSignal";
import { FOOTER_PLACES } from "@/lib/places";

/**
 * Footer: the signal line and prompt on top, then copyright and social links
 * with the green Instagram and Substack icons, as they have always been.
 */
export default function Footer() {
  return (
    <footer className="eg-foot">
      <FooterSignal places={FOOTER_PLACES} />
      <div className="eg-foot-row">
        <span>
          © 2026 Eric Escapes
          <br />
          All rights reserved
        </span>
        <span className="eg-social">
          <Link href="/my-gear">My gear</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="https://www.instagram.com/ericescapes" target="_blank" rel="noopener noreferrer">
            <svg width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x={3} y={3} width={18} height={18} rx={5} stroke="var(--ee-accent)" strokeWidth={1.6} />
              <circle cx={12} cy={12} r={4.2} stroke="var(--ee-accent)" strokeWidth={1.6} />
              <circle cx={17.4} cy={6.6} r={1.1} fill="var(--ee-accent)" />
            </svg>
            Instagram
          </a>
          <a href="https://ericescapes.substack.com" target="_blank" rel="noopener noreferrer">
            <svg width={13} height={14} viewBox="0 0 24 26" fill="none" aria-hidden>
              <path d="M2 1.5 H22 M2 7 H22" stroke="var(--ee-accent)" strokeWidth={2.4} />
              <path d="M2 12.5 H22 V24.5 L12 19 L2 24.5 Z" fill="var(--ee-accent)" />
            </svg>
            Substack
          </a>
        </span>
      </div>
    </footer>
  );
}
