"use client";

import { X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef } from "react";
import { cartLines, fullName, photo, stock, type Product } from "@/lib/products";
import { inr } from "@/lib/store";
import { storedList } from "@/lib/stored";

const cart = storedList("detec-cart");
const DrawerContext = createContext<() => void>(() => {});

export function useCart() {
  const slugs = cart.use();
  const lines = cartLines(slugs);
  const qtyOf = (slug: string) => lines.find((l) => l.p.slug === slug)?.qty ?? 0;
  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((sum, l) => sum + l.p.price * l.qty, 0),
    qtyOf,
    /** Sets how many of one listing are in the bag. Zero removes it, and the other lines keep their order. */
    setQty: (slug: string, qty: number) => cart.write([...new Set([...lines.map((l) => l.p.slug), slug])].flatMap((s) => Array(s === slug ? qty : qtyOf(s)).fill(s))),
    open: useContext(DrawerContext),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useEffect(() => ref.current?.close(), [pathname]);

  return (
    <DrawerContext.Provider value={() => ref.current?.showModal()}>
      {children}
      <Drawer ref={ref} />
    </DrawerContext.Provider>
  );
}

function Drawer({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const { lines, total } = useCart();
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="drawer" aria-label="Your bag" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="drawer-in">
        <div className="drawer-head">
          <h2>Your bag</h2>
          <button className="icon-btn" onClick={close} aria-label="Close bag">
            <X size={20} />
          </button>
        </div>
        {lines.length ? (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <CartLine key={l.p.slug} {...l} />
              ))}
            </ul>
            <div className="drawer-foot">
              <CartTotal total={total} />
              <Link className="btn btn-primary btn-block" href="/checkout">
                Checkout
              </Link>
            </div>
          </>
        ) : (
          <div className="empty">
            <h3>Nothing here yet</h3>
            <p>Most listings are a single unit. Add one and it will show up here.</p>
            <Link className="btn btn-primary" href="/shop" onClick={close}>
              Shop all
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}

export const CartTotal = ({ total }: { total: number }) => (
  <>
    <div className="row">
      <span>Standard delivery in India</span>
      <span>Free</span>
    </div>
    <div className="row total">
      <span>
        Total <span className="muted small">including GST</span>
      </span>
      <span>{inr(total)}</span>
    </div>
  </>
);

export function CartLine({ p, qty }: { p: Product; qty: number }) {
  const { setQty } = useCart();
  return (
    <li className="line">
      <Link href={`/product/${p.slug}`} className="tile line-img" tabIndex={-1} aria-hidden>
        <Image src={photo(p)} alt="" width={96} height={96} />
      </Link>
      <div>
        <Link href={`/product/${p.slug}`} className="line-name">
          {fullName(p)}
        </Link>
        <p className="muted small">
          {p.grade}, {p.id}
        </p>
        {stock(p) > 1 && <Quantity value={qty} max={stock(p)} name={fullName(p)} onChange={(n) => setQty(p.slug, n)} />}
        <button className="text-btn small" onClick={() => setQty(p.slug, 0)}>
          Remove<span className="sr"> {fullName(p)}</span>
        </button>
      </div>
      <span className="price">{inr(p.price * qty)}</span>
    </li>
  );
}

export const Quantity = ({ value, max, name, onChange }: { value: number; max: number; name: string; onChange: (n: number) => void }) => (
  <span className="qty" role="group" aria-label={`Quantity of ${name}`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One fewer">
      −
    </button>
    <output aria-live="polite">{value}</output>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more">
      +
    </button>
  </span>
);
