"use client";

import { MagnifyingGlass, SlidersHorizontal, X } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { ProductCard } from "@/components/ProductCard";
import { deptById, DEPARTMENTS } from "@/lib/departments";
import { facetsFor, FILTER_KEYS, filterProducts, NARROW_KEYS, PRICE_BANDS, SORTS } from "@/lib/filter";
import { GRADES, PRODUCTS } from "@/lib/products";

type Option = { id: string; label: string };

// In GB, so 8 GB sorts before 16 GB and 512 GB before 1 TB.
const size = (v: string) => parseFloat(v) * (v.includes("TB") ? 1024 : 1);
const options = (values: (string | number | undefined)[]): Option[] =>
  [...new Set(values.filter((v) => v !== undefined).map(String))]
    .sort((a, b) => (/^\d/.test(a) && /^\d/.test(b) ? size(a) - size(b) : a.localeCompare(b)))
    .map((v) => ({ id: v, label: v }));

export function ShopView() {
  const params = useSearchParams();
  const sheet = useRef<HTMLDialogElement>(null);
  const results = filterProducts(PRODUCTS, params);

  const dept = deptById(params.get("dept"));
  const subs = params.getAll("sub");
  const inDept = PRODUCTS.filter((p) => !dept || p.dept === dept.id);
  // Choosing "Lens" drops the shutter filter, and choosing "Phone" drops the laptop brands.
  const pool = inDept.filter((p) => !subs.length || subs.includes(p.sub));
  const groups: { key: string; title: string; options: Option[] }[] = [
    ...(dept ? [{ key: "sub", title: "Type", options: dept.subs.map((s) => ({ id: s, label: s })) }] : []),
    // One flat list of Canon, Hikvision and Kohler helps nobody, so brands wait for a department.
    ...(dept ? [{ key: "brand", title: "Brand", options: options(pool.map((p) => p.brand)) }] : []),
    ...facetsFor(params).map((f) => {
      const values = pool.map((p) => p.attrs[f.key]);
      return { key: f.key, title: f.title, options: values.every((v) => v === undefined) ? [] : (f.bands ?? options(values)) };
    }),
    { key: "grade", title: "Condition", options: Object.keys(GRADES).map((g) => ({ id: g, label: g })) },
    { key: "price", title: "Price", options: PRICE_BANDS },
  ].filter((g) => g.options.length);
  const active = groups.flatMap((g) => params.getAll(g.key).map((id) => ({ key: g.key, id, label: g.options.find((o) => o.id === id)?.label ?? id })));

  const update = (fn: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    fn(next);
    window.history.replaceState(null, "", next.size ? `/shop?${next}` : "/shop");
  };
  const toggle = (key: string, id: string) =>
    update((next) => {
      const rest = next.getAll(key).filter((v) => v !== id);
      const wasOn = next.getAll(key).includes(id);
      next.delete(key);
      [...rest, ...(wasOn ? [] : [id])].forEach((v) => next.append(key, v));
    });
  const clear = () => update((next) => [...FILTER_KEYS, "q"].forEach((k) => next.delete(k)));

  const setDept = (id: string | null) =>
    update((next) => {
      ["dept", ...NARROW_KEYS].forEach((k) => next.delete(k));
      if (id) next.set("dept", id);
    });

  const openBoxOnly = params.getAll("grade").join() === "Open Box";
  const heading = dept?.name ?? (openBoxOnly ? "Open Box" : "Shop all");

  const filters = (
    <>
      {groups.map((g) => (
        <fieldset key={g.key} className="filter">
          <legend>{g.title}</legend>
          <div className={g.options.length > 9 ? "filter-long" : undefined}>
            {g.options.map((o) => (
              <label key={o.id}>
                <input type="checkbox" checked={params.getAll(g.key).includes(o.id)} onChange={() => toggle(g.key, o.id)} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );

  return (
    <div className="wrap shop">
      <h1>{heading}</h1>
      <div className="depts" role="group" aria-label="Category">
        <button className="chip" aria-pressed={!dept} onClick={() => setDept(null)}>
          All
        </button>
        {DEPARTMENTS.map((d) => (
          <button key={d.id} className="chip" aria-pressed={d.id === dept?.id} onClick={() => setDept(d.id)}>
            {d.name}
          </button>
        ))}
      </div>
      <div className="shop-bar">
        <label className="field-search">
          <MagnifyingGlass size={18} aria-hidden />
          <input
            type="search"
            aria-label="Search the shop"
            placeholder="Search cameras, laptops, tools and more."
            value={params.get("q") ?? ""}
            onChange={(e) => update((next) => (e.target.value ? next.set("q", e.target.value) : next.delete("q")))}
          />
        </label>
        <button className="btn btn-ghost only-mobile" onClick={() => sheet.current?.showModal()}>
          <SlidersHorizontal size={18} aria-hidden />
          Filters{active.length > 0 && ` (${active.length})`}
        </button>
        <label className="sort">
          <span className="sr">Sort by</span>
          <select value={params.get("sort") ?? "featured"} onChange={(e) => update((next) => (e.target.value === "featured" ? next.delete("sort") : next.set("sort", e.target.value)))}>
            {Object.entries(SORTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="shop-body">
        <aside aria-label="Filters">{filters}</aside>
        <div>
          <h2 className="sr-only">Products</h2>
          <div className="chips">
            <p aria-live="polite">
              {results.length} {results.length === 1 ? "item" : "items"}
            </p>
            {active.map((a) => (
              <button key={a.key + a.id} className="chip" onClick={() => toggle(a.key, a.id)} aria-label={`Remove filter ${a.label}`}>
                {a.label}
                <X size={13} aria-hidden />
              </button>
            ))}
            {active.length > 0 && (
              <button className="text-btn small" onClick={clear}>
                Clear all
              </button>
            )}
          </div>
          {results.length ? (
            <div className="grid grid-4">
              {results.map((p, i) => (
                <ProductCard key={p.slug} p={p} eager={i < 6} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <h2>Nothing matches yet</h2>
              <p>Remove a filter, or clear them all and start again.</p>
              <button className="btn btn-primary" onClick={clear}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      <dialog ref={sheet} className="drawer" aria-label="Filters" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="drawer-in">
          <div className="drawer-head">
            <h2>Filters</h2>
            <button className="icon-btn" onClick={() => sheet.current?.close()} aria-label="Close filters">
              <X size={20} />
            </button>
          </div>
          <div className="sheet-body">{filters}</div>
          <div className="drawer-foot">
            <button className="btn btn-primary btn-block" onClick={() => sheet.current?.close()}>
              Show {results.length} {results.length === 1 ? "item" : "items"}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
