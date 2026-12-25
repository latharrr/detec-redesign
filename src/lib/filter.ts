import { DEPARTMENTS, deptById, type Facet } from "./departments.ts";
import type { Product } from "./products";

export const SORTS = {
  featured: "Recommended",
  newest: "Newest first",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  condition: "Best condition",
} as const;

export const PRICE_BANDS = [
  { id: "0-10000", label: "Under ₹10,000" },
  { id: "10000-25000", label: "₹10,000 to ₹25,000" },
  { id: "25000-50000", label: "₹25,000 to ₹50,000" },
  { id: "50000-100000", label: "₹50,000 to ₹1,00,000" },
  { id: "100000-", label: "Above ₹1,00,000" },
];

// Best first. An unused open-box unit outranks a used one.
const GRADE_RANK = ["Open Box", "Like New", "Excellent", "Good"];

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
// "laptops" and "laptop" should find the same things.
const stem = (w: string) => (w.length > 3 ? w.replace(/s$/, "") : w);

/** Every word must match, ignoring punctuation, so "xt4", "x-t4" and "fuji xt4" all find the X-T4. */
export function matches(p: Product, query: string) {
  const text = [p.brand, p.name, p.kit, p.sub, deptById(p.dept)?.name, p.grade, p.keywords, ...Object.values(p.attrs)].filter((v) => v !== undefined).join(" ");
  const hay = squash(text);
  return query.split(/\s+/).map(squash).filter(Boolean).map(stem).every((w) => hay.includes(w));
}

const inBand = (n: number, band: string) => {
  const [min, max] = band.split("-");
  return n >= Number(min) && n < (max ? Number(max) : Infinity);
};

/** Facets only apply inside their department, so a leftover ?mount= never hides every laptop. */
export const facetsFor = (params: URLSearchParams): Facet[] => deptById(params.get("dept"))?.facets ?? [];

const FACET_KEYS = [...new Set(DEPARTMENTS.flatMap((d) => d.facets.map((f) => f.key)))];
/** Everything a department change resets. */
export const NARROW_KEYS = ["sub", "brand", ...FACET_KEYS];
export const FILTER_KEYS = [...NARROW_KEYS, "grade", "price"];

/** Newest first, with departments spread evenly so the largest one does not fill the first page. */
export function mixed(products: Product[]) {
  const newest = products.toSorted((a, b) => b.listed.localeCompare(a.listed));
  const place = new Map(newest.map((p) => {
    const dept = newest.filter((o) => o.dept === p.dept);
    return [p, dept.indexOf(p) / dept.length];
  }));
  return newest.sort((a, b) => place.get(a)! - place.get(b)!);
}

export function filterProducts(all: Product[], params: URLSearchParams) {
  const dept = deptById(params.get("dept"));
  const any = (k: string, test: (id: string) => boolean) => !params.getAll(k).length || params.getAll(k).some(test);
  const facets = facetsFor(params);

  const out = mixed(all).filter(
    (p) =>
      (!dept || p.dept === dept.id) &&
      matches(p, params.get("q") ?? "") &&
      any("sub", (v) => v === p.sub) &&
      (!dept || any("brand", (v) => v === p.brand)) &&
      any("grade", (v) => v === p.grade) &&
      any("price", (v) => inBand(p.price, v)) &&
      facets.every((f) => {
        const a = p.attrs[f.key];
        return any(f.key, (v) => a !== undefined && (f.bands ? inBand(Number(a), v) : String(a) === v));
      }),
  );

  const sort = params.get("sort");
  if (sort === "newest") out.sort((a, b) => b.listed.localeCompare(a.listed));
  if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
  if (sort === "condition") out.sort((a, b) => GRADE_RANK.indexOf(a.grade) - GRADE_RANK.indexOf(b.grade));
  // Sold units go last in every order.
  return out.sort((a, b) => Number(b.inStock) - Number(a.inStock));
}
