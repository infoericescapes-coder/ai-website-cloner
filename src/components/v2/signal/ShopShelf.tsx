"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Look, Product } from "@/data/shop";
import { tear } from "./glitch";
import { ear } from "./sound";

/**
 * The shop shelf: three covers in a dark room, the chosen one at the front,
 * with its looks below as before and after comparisons. All three products are
 * in the page's HTML; choosing one only changes which is on show.
 */
function Compare({ look, on }: { look: Look; on: boolean }) {
  const box = useRef<HTMLDivElement | null>(null);
  const was = useRef(on);
  useEffect(() => {
    if (on && !was.current) box.current?.querySelectorAll("img").forEach((i) => tear(i));
    was.current = on;
  }, [on]);
  return (
    <div hidden={!on}>
      <div ref={box} className="eg-ba">
        <Image src={look.before} alt={`${look.name}, before`} fill sizes="(max-width: 760px) 100vw, 56vw" data-half="before" />
        <Image src={look.after} alt={`${look.name}, after`} fill sizes="(max-width: 760px) 100vw, 56vw" data-half="after" className="eg-after" />
        <i aria-hidden />
        <input
          type="range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label={`Compare before and after ${look.name}`}
          onInput={(e) => box.current?.style.setProperty("--x", String(Number(e.currentTarget.value) / 100))}
        />
      </div>
      <p className="eg-m eg-cap">
        <span>Straight off the camera</span>
        <b>{look.name}</b>
      </p>
    </div>
  );
}

function Detail({ product, on }: { product: Product; on: boolean }) {
  const [k, setK] = useState(0);
  const button = product.href.startsWith("/") ? (
    <Link className="eg-btn" href={product.href}>
      {product.button}
    </Link>
  ) : (
    <a className="eg-btn" href={product.href} target="_blank" rel="noopener noreferrer">
      {product.button}
    </a>
  );
  return (
    <section className="eg-detail" hidden={!on} aria-labelledby={`${product.id}-name`}>
      <div>
        <h2 id={`${product.id}-name`} className="eg-h2">
          {product.name}
        </h2>
        <p className="eg-detail-text">{product.text}</p>
        <div className="eg-buy">
          {button}
          {product.price ? (
            <span className="eg-m">
              <b>{product.price}</b>
            </span>
          ) : null}
        </div>
      </div>
      {product.looks.length ? (
        <div>
          <div className="eg-tabs" role="group" aria-label={`${product.name} looks`}>
            {product.looks.map((l, i) => (
              <button
                key={l.name}
                type="button"
                aria-pressed={i === k}
                onClick={() => {
                  ear("look");
                  setK(i);
                }}
              >
                {l.name}
              </button>
            ))}
          </div>
          {product.looks.map((l, i) => (
            <Compare key={l.name} look={l} on={i === k} />
          ))}
        </div>
      ) : (
        <ul className="eg-m eg-facts">
          {product.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function ShopShelf({ products }: { products: Product[] }) {
  const [c, setC] = useState(0);
  const from = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const N = products.length;
  const go = (n: number) => {
    const next = ((n % N) + N) % N;
    if (next === c) return;
    ear("hop", next);
    setC(next);
  };
  return (
    <>
      <section
        className="eg-shelf"
        aria-label="Products"
        onPointerDown={(e) => {
          from.current = { x: e.clientX, y: e.clientY };
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          const f = from.current;
          from.current = null;
          if (!f) return;
          const d = e.clientX - f.x;
          if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - f.y)) {
            swiped.current = true;
            go(c + (d < 0 ? 1 : -1));
          }
        }}
        onPointerCancel={() => {
          from.current = null;
        }}
      >
        {products.map((p, i) => {
          let d = i - c;
          if (d > N / 2) d -= N;
          if (d < -N / 2) d += N;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={!d}
              aria-label={p.name}
              onClick={() => {
                if (!swiped.current) go(i);
              }}
              style={{
                transform: `translateX(-50%) translateX(${d * 105}%) translateZ(${d ? -260 : 40}px) rotateY(${-d * 42}deg)`,
                filter: d ? "brightness(.4)" : undefined,
                zIndex: d ? 1 : 2,
              }}
            >
              <Image src={p.cover} alt="" width={800} height={1200} sizes="(max-width: 760px) 60vw, 380px" priority={!i} draggable={false} />
            </button>
          );
        })}
      </section>
      <div className="eg-wrap">
        {products.map((p, i) => (
          <Detail key={p.id} product={p} on={i === c} />
        ))}
      </div>
    </>
  );
}
