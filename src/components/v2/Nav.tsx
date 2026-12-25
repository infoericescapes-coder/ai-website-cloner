"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import WordmarkFlicker from "./chrome/WordmarkFlicker";
import { onSound, soundOn, toggleSound } from "./signal/sound";

/**
 * The menu: logo, five plain links, and the sound switch (off until pressed).
 * One row at every width. On a phone the wordmark drops away so all five links
 * fit without a hidden menu.
 */
const LINKS = [
  { label: "Home", href: "/" },
  { label: "Diaries", href: "/blog-1" },
  { label: "Gear", href: "/my-gear" },
  { label: "Shop", href: "/store" },
  { label: "About", href: "/about" },
] as const;

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/store") return /^\/(store|chaostocalm|visualdiary|sydneychrome)(\/|$)/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav() {
  const pathname = usePathname() ?? "/";
  const loud = useSyncExternalStore(onSound, soundOn, () => false);

  return (
    <nav className="eg-nav" aria-label="Main">
      <Link href="/" className="eg-logo" aria-label="Eric Escapes home">
        <WordmarkFlicker>
          <svg viewBox="0 0 48 48" fill="none" strokeWidth={2} aria-hidden>
            <path d="M14 4H4V14M34 4H44V14M44 34V44H34M14 44H4V34" />
            <path d="M21 16H13V32H21M13 24H19" />
            <path d="M27 16H35V32H27M35 24H29" />
          </svg>
          <span className="eg-logo-word">ERIC ESCAPES</span>
        </WordmarkFlicker>
      </Link>
      {LINKS.map((l) => {
        const active = isActive(l.href, pathname);
        return (
          <Link key={l.href} href={l.href} className="eg-l" data-on={active} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
      <button type="button" aria-pressed={loud} onClick={toggleSound}>
        {loud ? "sound on" : "sound off"}
      </button>
    </nav>
  );
}
