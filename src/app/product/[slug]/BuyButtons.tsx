"use client";

import { ShareNetwork, WhatsappLogo } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Quantity, useCart } from "@/components/Cart";
import { WishButton } from "@/components/WishButton";
import { fullName, stock, type Product } from "@/lib/products";
import { inr, STORE, waLink } from "@/lib/store";

/** On phones .buy-main becomes a bar fixed to the bottom of the screen, with the price in it. */
export function BuyButtons({ p }: { p: Product }) {
  const cart = useCart();
  const router = useRouter();
  const inBag = cart.qtyOf(p.slug);
  const [picked, setPicked] = useState(1);
  const [copied, setCopied] = useState(false);
  const qty = inBag || picked;
  const name = fullName(p);

  async function share() {
    const url = window.location.href;
    if (navigator.share) return navigator.share({ title: name, url }).catch(() => {}); // closing the share sheet rejects
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <div className="buy-btns">
      {stock(p) > 1 && (
        <div className="row">
          <span>Quantity</span>
          <Quantity value={qty} max={stock(p)} name={name} onChange={(n) => (inBag ? cart.setQty(p.slug, n) : setPicked(n))} />
        </div>
      )}
      {p.inStock && (
        <div className="buy-main">
          <span className="buy-price-bar" aria-hidden>
            {inr(p.price)}
          </span>
          <button
            className="btn btn-primary"
            onClick={() => {
              cart.setQty(p.slug, qty);
              router.push("/checkout");
            }}
          >
            Buy Now
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              cart.setQty(p.slug, qty);
              cart.open();
            }}
          >
            {inBag ? "View Bag" : "Add to Bag"}
          </button>
        </div>
      )}
      <div className="buy-ask">
        <a className="btn btn-wa" href={waLink(`Hi Detec, I have a question about unit ${p.id}, the ${name}.`)} target="_blank" rel="noreferrer">
          <WhatsappLogo size={20} aria-hidden />
          Ask about this unit
        </a>
        <a className="btn btn-ghost" href={STORE.tel}>
          Call
        </a>
      </div>
      <div className="buy-more">
        <WishButton slug={p.slug} name={name} label />
        <button type="button" className="btn btn-ghost btn-small" onClick={share}>
          <ShareNetwork size={18} aria-hidden />
          <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
        </button>
      </div>
    </div>
  );
}
