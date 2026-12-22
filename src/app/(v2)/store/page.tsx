import type { Metadata } from "next";
import ShopShelf from "@/components/v2/signal/ShopShelf";
import SubscribeBar from "@/components/v2/SubscribeBar";
import { PRODUCTS } from "@/data/shop";

/** Shop. Products live in src/data/shop.ts; each links to its own page. */
export const metadata: Metadata = {
  title: "Store · ERIC ESCAPES",
  description:
    "Digital shop: Lightroom preset packs from the road, Chaos to Calm (pay what you want) and the free Visual Diary Collection, plus Simple Social, a free iOS app for zine-style carousels and stories.",
};

export default function StorePage() {
  return (
    <div className="eg-page">
      <div className="eg-wrap eg-top eg-shophead">
        <h1 className="eg-h1 is-big">Shop</h1>
      </div>
      <ShopShelf products={PRODUCTS} />
      <div className="eg-sub">
        <SubscribeBar />
      </div>
    </div>
  );
}
