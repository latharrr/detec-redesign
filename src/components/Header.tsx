"use client";

import { Handbag, Heart, List, MagnifyingGlass, User, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brandsOf, DEPARTMENTS } from "@/lib/departments";
import { matches } from "@/lib/filter";
import { fullName, photo, PRODUCTS } from "@/lib/products";
import { inr, STORE, waLink } from "@/lib/store";
import { wishlist } from "@/lib/stored";
import { useCart } from "./Cart";
import { Logo } from "./Logo";

const EXTRA = [
  ["Open Box", "/shop?grade=Open+Box"],
  ["Sell Your Gear", "/sell"],
];

const MORE = [
  ["Can We Trust Detec?", "/can-we-trust-detec"],
  ["About Detec", "/about"],
  ["Contact", "/contact"],
  ["Log in", "/account"],
  ["Wishlist", "/wishlist"],
];

const MENU = DEPARTMENTS.map((d) => ({ ...d, href: `/shop?dept=${d.id}`, brands: brandsOf(d.id, PRODUCTS).slice(0, 8) }));

// One from each side of the shop, so the range is obvious before anyone types.
const POPULAR = ["Fujifilm", "iPhone", "Laptop", "Drill", "CCTV", "Headphones", "Coffee", "Basin"];

export function Header() {
  const { count, open } = useCart();
  const saved = wishlist.use().length;
  const menu = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const [shut, setShut] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    menu.current?.close();
    search.current?.close();
  }, [pathname]);

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>Free standard delivery across India</span>
          <a href={STORE.tel}>Call {STORE.phone}</a>
        </div>
      </div>
      <header className="header">
        <div className="wrap">
          <button className="icon-btn only-mobile" onClick={() => menu.current?.showModal()} aria-label="Open menu">
            <List size={22} />
          </button>
          <Link href="/" className="logo" aria-label="Detec home">
            <Logo />
          </Link>
          <button className="search-open" onClick={() => search.current?.showModal()} aria-label="Search">
            <MagnifyingGlass size={20} aria-hidden />
            <span aria-hidden>Search cameras, laptops, tools and more.</span>
          </button>
          <div className="header-tools">
            <Link className="icon-btn" href="/account" aria-label="Your account">
              <User size={21} />
            </Link>
            <Link className="icon-btn" href="/wishlist" aria-label={`Wishlist, ${saved} saved`}>
              <Heart size={21} />
              {saved > 0 && <span className="count">{saved}</span>}
            </Link>
            <button className="icon-btn" onClick={open} aria-label={`Bag, ${count} item${count === 1 ? "" : "s"}`}>
              <Handbag size={21} />
              {count > 0 && <span className="count">{count}</span>}
            </button>
          </div>
        </div>
        {/* Panels open on hover or keyboard focus. Escape or a click shuts them until the pointer or focus leaves. */}
        <nav
          className="nav wrap"
          aria-label="Main"
          data-shut={shut || undefined}
          onKeyDown={(e) => e.key === "Escape" && setShut(true)}
          onClick={() => setShut(true)}
          onMouseLeave={() => setShut(false)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setShut(false)}
        >
          <ul>
            {MENU.map((d) => (
              <li key={d.id}>
                <Link href={d.href}>{d.name}</Link>
                <div className="panel">
                  <div>
                    <h2>Type</h2>
                    {d.subs.map((s) => (
                      <Link key={s} href={`${d.href}&sub=${encodeURIComponent(s)}`}>
                        {s}
                      </Link>
                    ))}
                  </div>
                  {d.brands.length > 0 && (
                    <div>
                      <h2>Brand</h2>
                      {d.brands.map((b) => (
                        <Link key={b} href={`${d.href}&brand=${encodeURIComponent(b)}`}>
                          {b}
                        </Link>
                      ))}
                    </div>
                  )}
                  <div>
                    <h2>Ask us for</h2>
                    {d.ask.map((a) => (
                      <a key={a} href={waLink(`Hi Detec, do you have this in stock? ${a}`)} target="_blank" rel="noreferrer">
                        {a}
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            ))}
            {EXTRA.map(([label, href]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <dialog ref={menu} className="drawer drawer-left" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && menu.current?.close()}>
        <div className="drawer-in">
          <div className="drawer-head">
            <Logo />
            <button className="icon-btn" onClick={() => menu.current?.close()} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>
          <nav className="menu" aria-label="Mobile" onClick={(e) => (e.target as Element).closest("a") && menu.current?.close()}>
            {MENU.map((d) => (
              <details key={d.id} name="menu">
                <summary>{d.name}</summary>
                <Link href={d.href}>All {d.name}</Link>
                {d.subs.map((s) => (
                  <Link key={s} href={`${d.href}&sub=${encodeURIComponent(s)}`}>
                    {s}
                  </Link>
                ))}
                {d.brands.length > 0 && (
                  <p className="pills">
                    {d.brands.map((b) => (
                      <Link key={b} className="chip" href={`${d.href}&brand=${encodeURIComponent(b)}`}>
                        {b}
                      </Link>
                    ))}
                  </p>
                )}
              </details>
            ))}
            {EXTRA.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
            <div className="menu-more">
              {MORE.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
              <a href={STORE.tel}>Call {STORE.phone}</a>
            </div>
          </nav>
        </div>
      </dialog>

      <Search ref={search} />
    </>
  );
}

function Search({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const close = () => ref.current?.close();
  const hits = q.trim() ? PRODUCTS.filter((p) => matches(p, q)).sort((a, b) => Number(b.inStock) - Number(a.inStock)) : [];
  const inDepts = DEPARTMENTS.map((d) => ({ ...d, count: hits.filter((p) => p.dept === d.id).length })).filter((d) => d.count);

  return (
    <dialog ref={ref} className="search" aria-label="Search" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="search-in">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
            close();
          }}
        >
          <MagnifyingGlass size={21} aria-hidden />
          <input
            type="search"
            aria-label="Search the store"
            placeholder="Search cameras, laptops, tools and more."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
          <button type="button" className="icon-btn" onClick={close} aria-label="Close search">
            <X size={20} />
          </button>
        </form>
        {!q.trim() && (
          <div className="suggest">
            <h2>Popular searches</h2>
            <div className="pills">
              {POPULAR.map((t) => (
                <button key={t} type="button" className="chip" onClick={() => setQ(t)}>
                  {t}
                </button>
              ))}
            </div>
            <h2>Categories</h2>
            <ul>
              {DEPARTMENTS.map((d) => (
                <li key={d.id}>
                  <Link href={`/shop?dept=${d.id}`} onClick={close}>
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div aria-live="polite">
          {q.trim() && !hits.length && <p className="search-none">No match for “{q.trim()}”. Try a brand, a model number or a product type.</p>}
          {inDepts.length > 0 && (
            <div className="pills">
              {inDepts.map((d) => (
                <Link key={d.id} className="chip" href={`/shop?dept=${d.id}&q=${encodeURIComponent(q.trim())}`} onClick={close}>
                  {d.name} ({d.count})
                </Link>
              ))}
            </div>
          )}
          {hits.length > 0 && (
            <ul className="lines">
              {hits.slice(0, 5).map((p) => (
                <li key={p.slug}>
                  <Link href={`/product/${p.slug}`} className="line" onClick={close}>
                    <span className="tile line-img">
                      <Image src={photo(p)} alt="" width={96} height={96} />
                    </span>
                    <span>
                      <span className="line-name">{fullName(p)}</span>
                      <span className="muted small">{p.inStock ? `${p.sub}, ${p.grade}` : "Sold"}</span>
                    </span>
                    <span className="price">{inr(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {hits.length > 5 && (
            <Link className="search-all" href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={close}>
              See all {hits.length} results
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
