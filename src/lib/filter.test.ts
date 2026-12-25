import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { attrText, brandsOf, DEPARTMENTS, proof } from "./departments.ts";
import { filterProducts, matches, PRICE_BANDS } from "./filter.ts";
import { cartLines, PRODUCTS, similar, sku, stock } from "./products.ts";
import { deliveryFor } from "./pincode.ts";
import { POLICIES } from "./policies.ts";

const run = (qs: string) => filterProducts(PRODUCTS, new URLSearchParams(qs));
const total = (counts: number[]) => counts.reduce((a, b) => a + b, 0);

test("search ignores case, spaces, hyphens and plurals", () => {
  const xt5 = PRODUCTS.find((p) => p.name === "X-T5")!;
  for (const q of ["xt5", "X-T5", "fujifilm xt5", "  x-t5 ", "cameras"]) assert.ok(matches(xt5, q), q);
  assert.ok(!matches(xt5, "nikon"));
});

test("everyday words find each department", () => {
  for (const [q, dept] of [["laptops", "computing"], ["phones", "computing"], ["drill", "tools"], ["cctv", "security"], ["kitchen", "home"], ["tap", "bathroom"], ["headphones", "electronics"], ["lens", "cameras"]])
    assert.ok(run(`q=${q}`).some((p) => p.dept === dept), q);
});

test("values in one group widen, groups narrow", () => {
  const two = run("dept=cameras&brand=Sony&brand=Canon");
  assert.ok(two.length && two.every((p) => ["Sony", "Canon"].includes(p.brand)));
  const narrowed = run("dept=cameras&brand=Sony&brand=Canon&sub=DSLR");
  assert.ok(narrowed.length && narrowed.length < two.length && narrowed.every((p) => p.sub === "DSLR"));
});

test("category filters only apply inside their own category", () => {
  assert.equal(run("dept=computing&mount=Sony+E").length, run("dept=computing").length);
  const e = run("dept=cameras&mount=Sony+E");
  assert.ok(e.length && e.every((p) => p.attrs.mount === "Sony E"));
  const low = run("dept=cameras&shutter=0-5000");
  assert.ok(low.length && low.every((p) => Number(p.attrs.shutter) < 5000 && p.sub !== "Lens"));
});

test("departments, price bands and battery bands each cover every product once", () => {
  assert.equal(total(DEPARTMENTS.map((d) => run(`dept=${d.id}`).length)), PRODUCTS.length);
  assert.equal(total(PRICE_BANDS.map((b) => run(`price=${b.id}`).length)), PRODUCTS.length);
  const battery = DEPARTMENTS.find((d) => d.id === "computing")!.facets.find((f) => f.key === "battery")!;
  assert.equal(total(battery.bands!.map((b) => run(`dept=computing&battery=${b.id}`).length)), PRODUCTS.filter((p) => p.dept === "computing" && p.attrs.battery !== undefined).length);
});

test("each sort orders live units and keeps sold units last", () => {
  const live = (s: string) => run(`sort=${s}`).filter((p) => p.inStock);
  const ordered = (n: number[]) => assert.deepEqual(n, [...n].sort((a, b) => a - b));
  ordered(live("price-asc").map((p) => p.price));
  ordered(live("price-desc").map((p) => -p.price));
  ordered(live("newest").map((p) => -Date.parse(p.listed)));
  assert.equal(live("condition")[0].grade, "Open Box");
  assert.equal(live("condition").at(-1)!.grade, "Good");
  for (const s of ["", "newest", "price-asc"]) {
    const flags = run(`sort=${s}`).map((p) => p.inStock);
    assert.ok(flags.lastIndexOf(true) < flags.indexOf(false), s);
  }
});

test("no match returns nothing", () => assert.equal(run("q=hasselblad").length, 0));

test("every listing is complete and consistent", () => {
  for (const key of ["slug", "id"] as const) assert.equal(new Set(PRODUCTS.map((p) => p[key])).size, PRODUCTS.length, key);
  for (const p of PRODUCTS) {
    const dept = DEPARTMENTS.find((d) => d.id === p.dept)!;
    assert.ok(dept.subs.includes(p.sub), `${p.slug}: ${p.sub}`);
    assert.ok(p.photos.length && p.box.length && p.checks.length >= 2 && p.specs.length >= 3, p.slug);
    for (let n = 1; n <= p.photos.length; n++) assert.ok(existsSync(`public/products/${p.slug}-${n}.webp`), `${p.slug}-${n}`);
    assert.ok(p.price > 0, p.slug);
    assert.ok(!Number.isNaN(Date.parse(p.listed)), p.slug);
    assert.ok(proof(p).length > 2, p.slug);
    // Used units say what is wrong with them. Only like-new and open-box ones may have nothing to report.
    if (p.grade === "Excellent" || p.grade === "Good") assert.ok(p.defects.length, `${p.slug}: no defects listed`);
  }
});

test("every department and subcategory has stock, and tiles exist", () => {
  for (const d of DEPARTMENTS) {
    for (const s of d.subs) assert.ok(PRODUCTS.some((p) => p.dept === d.id && p.sub === s), `${d.id}: ${s}`);
    for (const f of d.facets) assert.ok(PRODUCTS.some((p) => p.dept === d.id && p.attrs[f.key] !== undefined), `${d.id}: ${f.key}`);
    assert.ok(existsSync(`public/products/${d.tile}.webp`), d.tile);
  }
});

test("brands only filter inside a department", () => {
  assert.equal(run("brand=Canon").length, PRODUCTS.length);
  assert.ok(run("dept=cameras&brand=Canon").every((p) => p.brand === "Canon"));
  assert.ok(!brandsOf("security", PRODUCTS).includes("Canon"));
});

test("the default order starts with a mix of departments", () => {
  assert.ok(new Set(run("").slice(0, 12).map((p) => p.dept)).size >= 5);
});

test("related products stay in the same department", () => {
  for (const p of PRODUCTS) {
    const related = similar(p);
    assert.ok(related.length && related.every((o) => o.dept === p.dept && o.inStock && o !== p), p.slug);
  }
});

test("a repeated model needs its own unit ID, condition, price and photos", () => {
  for (const a of PRODUCTS) for (const b of PRODUCTS) if (a !== b && sku(a) === sku(b)) assert.ok(a.id !== b.id && a.price !== b.price && a.slug !== b.slug, a.slug);
});

test("the bag counts units, and never more than there are", () => {
  const many = PRODUCTS.find((p) => stock(p) > 1)!;
  const one = PRODUCTS.find((p) => stock(p) === 1)!;
  const sold = PRODUCTS.find((p) => !p.inStock)!;
  assert.ok(PRODUCTS.every((p) => stock(p) <= 1 || p.grade === "Open Box"));
  const lines = cartLines([one.slug, one.slug, sold.slug, "gone", ...Array(99).fill(many.slug)]);
  assert.deepEqual(lines.map((l) => [l.p.slug, l.qty]), [[one.slug, 1], [many.slug, stock(many)]]);
});

test("PIN codes: Delhi NCR gets local delivery, the rest standard, bad ones nothing", () => {
  assert.match(deliveryFor("110015")!.title, /Delhi NCR/);
  assert.match(deliveryFor("560001")!.title, /standard/);
  for (const bad of ["", "11001", "010015", "1100155", "abcdef"]) assert.equal(deliveryFor(bad), null, bad);
});

test("policies have text and no template gaps", () => {
  for (const p of POLICIES) assert.ok(p.sections.length && p.sections.every(([, body]) => body.length), p.slug);
  assert.doesNotMatch(JSON.stringify(POLICIES), /\[INSERT|undefined/);
});

test("shutter and battery read as plain text", () => {
  assert.equal(attrText("shutter", 0), "Unused");
  assert.equal(attrText("shutter", 12345), "12,345 shots");
  assert.equal(attrText("battery", 91), "91%");
});
