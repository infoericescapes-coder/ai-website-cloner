import type { Metadata } from "next";
import Link from "next/link";
import ShopShelf from "@/components/v2/signal/ShopShelf";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { PRODUCTS } from "@/data/shop";

/** Shop. Products live in src/data/shop.ts; each links to its own page. */
export const metadata: Metadata = {
  title: "Store · ERIC ESCAPES",
  description:
    "Digital shop: Lightroom preset packs from the road, Chaos to Calm (pay what you want) and the free Visual Diary Collection, plus Simple Social, a free iOS app for zine-style carousels and stories.",
};

const FREE_PACKS = [
  { name: "Visual Diary Collection", href: "/visualdiary" },
  { name: "Sydney Chrome", href: "/sydneychrome" },
];

export default function StorePage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top eg-shophead">
        <h1 className="eg-h1 is-big">Shop</h1>
        <nav aria-label="Free preset packs" className="eg-m flex flex-wrap items-center" style={{ columnGap: 22, marginTop: 10 }}>
          <span>Free packs</span>
          {FREE_PACKS.map((p) => (
            <Link key={p.href} href={p.href} className="ee-social" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, textDecoration: "underline", textUnderlineOffset: 4, transition: "color 120ms ease" }}>
              {p.name} →
            </Link>
          ))}
        </nav>
      </div>
      <ShopShelf products={PRODUCTS} />
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
