import { CAMERAS } from "./catalog/cameras.ts";
import { OTHERS } from "./catalog/others.ts";
import type { AttrKey, DeptId } from "./departments.ts";

export type Grade = "Like New" | "Excellent" | "Good" | "Open Box";

export type Product = {
  slug: string;
  /** Printed on the unit's tag, so a buyer and the shop talk about the same item. */
  id: string;
  dept: DeptId;
  sub: string;
  brand: string;
  name: string;
  /** What is attached, bundled or configured, e.g. the kit lens. */
  kit?: string;
  grade: Grade;
  price: number;
  inStock: boolean;
  /** Units held. Only unused open-box lines have more than one. */
  qty?: number;
  listed: string;
  attrs: Partial<Record<AttrKey, string | number>>;
  /** Overrides the department's usual proof point on the card. */
  proof?: string;
  /** Extra search words. */
  keywords?: string;
  /** View names in order. Photo n is /products/{slug}-{n}.webp. */
  photos: string[];
  /** Set once every photo shows this physical unit. Until then the page calls them reference photos. */
  ownPhotos?: true;
  box: string[];
  /** Inspection report: what was checked and what was found. */
  checks: [area: string, result: string][];
  defects: string[];
  specs: [label: string, value: string][];
};

export const GRADES: Record<Grade, string> = {
  "Open Box": "Original and never used. The box was opened, dented or scratched.",
  "Like New": "Used lightly. No marks you can see at arm's length.",
  Excellent: "Light marks you find only when you look for them.",
  Good: "Visible wear. Everything works.",
};

// Sample catalogue. Specifications are the makers'; prices, unit IDs, dates, grades and inspection results are placeholders.
export const PRODUCTS: Product[] = [...CAMERAS, ...OTHERS];

/** Home page hero: the camera is the large photo. */
export const HERO = ["fujifilm-x100v", "macbook-air-15-m2", "bosch-gbh-18v-26-f"];

export const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const fullName = (p: Product) => (p.brand === "Unbranded" || p.name.includes(p.brand) ? p.name : `${p.brand} ${p.name}`);

/** The name for headings: a word joiner after each hyphen stops "24-70mm" and "18V-26" breaking across lines. */
export const headingName = (p: Product) => fullName(p).replace(/-/g, "-\u2060");

export const photo = (p: Product, n = 1) => `/products/${p.slug}-${n}.webp`;

const DEPT_CODE: Record<DeptId, string> = { cameras: "CAM", electronics: "ELE", computing: "LAP", tools: "TLS", security: "SEC", home: "HOM", bathroom: "BTH" };

/** Names the model. Two units of one model share a SKU and differ by unit ID. */
export const sku = (p: Product) => [DEPT_CODE[p.dept], p.brand, p.name].map((s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "")).join("-");

export const stock = (p: Product) => (p.inStock ? (p.qty ?? 1) : 0);

export const boxMissing = (p: Product) => p.grade !== "Open Box" && !p.box.some((b) => /original box/i.test(b));

/** The bag is a list of slugs, repeated once per unit. Unknown, sold and over-stock entries drop out. */
export const cartLines = (slugs: string[]) =>
  [...new Set(slugs)].flatMap((slug) => {
    const p = bySlug(slug);
    return p?.inStock ? [{ p, qty: Math.min(slugs.filter((s) => s === slug).length, stock(p)) }] : [];
  });

/** Same department only. Same kind first, then the same mount, then nearest in price. */
export function similar(p: Product, count = 5) {
  const score = (o: Product) => (o.sub === p.sub ? 0 : 1e8) + (p.attrs.mount && o.attrs.mount === p.attrs.mount ? 0 : 1e6) + Math.abs(o.price - p.price);
  return PRODUCTS.filter((o) => o.slug !== p.slug && o.inStock && o.dept === p.dept).sort((a, b) => score(a) - score(b)).slice(0, count);
}
