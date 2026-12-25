"use client";

import Link from "next/link";
import { useEffect } from "react";
import { bySlug, type Product } from "@/lib/products";
import { recent, wishlist } from "@/lib/stored";
import { ProductCard } from "./ProductCard";

const listed = (slugs: string[]) => slugs.map(bySlug).filter((p): p is Product => !!p);

/** Shows what this visitor opened before, and records the product being viewed. */
export function RecentlyViewed({ current }: { current?: string }) {
  const items = listed(recent.use()).filter((p) => p.slug !== current).slice(0, 5);
  useEffect(() => {
    if (current) recent.write([current, ...recent.read().filter((s) => s !== current)].slice(0, 12));
  }, [current]);
  if (!items.length) return null;
  return (
    <section className="wrap section">
      <h2>Recently viewed</h2>
      <div className="grid grid-5">
        {items.map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
    </section>
  );
}

export function Wishlist() {
  const items = listed(wishlist.use());
  return items.length ? (
    <div className="grid grid-5">
      {items.map((p) => (
        <ProductCard key={p.slug} p={p} />
      ))}
    </div>
  ) : (
    <div className="empty">
      <h2>Nothing saved yet</h2>
      <p>Tap the heart on any product to keep it here. The list stays on this device.</p>
      <Link className="btn btn-primary" href="/shop">
        Shop all
      </Link>
    </div>
  );
}
