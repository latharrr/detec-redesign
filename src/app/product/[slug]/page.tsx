import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { RecentlyViewed } from "@/components/Shelf";
import { attrs, deptOf } from "@/lib/departments";
import { boxMissing, bySlug, fullName, GRADES, headingName, photo, PRODUCTS, similar, sku, stock } from "@/lib/products";
import { inr, STORE, TERMS, waLink } from "@/lib/store";
import { BuyButtons } from "./BuyButtons";
import { Gallery } from "./Gallery";
import { PincodeCheck } from "./PincodeCheck";

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return {
    title: `${fullName(p)}, ${p.grade.toLowerCase()}`,
    description: `${fullName(p)}${p.kit ? ` ${p.kit}` : ""}. ${p.grade}, ${inr(p.price)}, with ${p.grade === "Open Box" ? "full brand warranty" : "a 100-day warranty"} and free delivery across India.`,
    openGraph: { images: [photo(p)] },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const openBox = p.grade === "Open Box";
  const dept = deptOf(p);
  const left = stock(p);

  return (
    <>
      <div className="wrap product">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/shop">Shop</Link>
          <Link href={`/shop?dept=${p.dept}`}>{dept.name}</Link>
          <Link href={`/shop?dept=${p.dept}&sub=${encodeURIComponent(p.sub)}`}>{p.sub}</Link>
        </nav>

        <div className="product-top">
          <div>
            <Gallery name={fullName(p)} photos={p.photos.map((label, i) => ({ label, src: photo(p, i + 1) }))} />
            {!p.ownPhotos && (
              <p className="photo-note">
                Reference photos of this model. <a href={waLink(`Hi Detec, please send photos of unit ${p.id}, the ${fullName(p)}, including any marks and the box.`)}>Get photos of unit {p.id} on WhatsApp</a> before you buy.
              </p>
            )}
          </div>

          <div className="buy">
            <p className="unit-id">
              <span className="tag">{p.id}</span> SKU {sku(p)}
            </p>
            <h1>{headingName(p)}</h1>
            {p.kit && <p className="muted">{p.kit}</p>}
            <p className="buy-price">
              <span>{inr(p.price)}</span>
              <small>Price includes GST</small>
            </p>
            <p className="stock" data-out={!left || undefined}>
              {left === 0 ? "Sold. Ask us about the next one." : left === 1 ? "Only 1 available. This exact unit." : `${left} available, all unused`}
            </p>

            <dl className="facts">
              <div>
                <dt>Condition</dt>
                <dd>{p.grade}</dd>
              </div>
              {attrs(p)
                .slice(0, 3)
                .map((a) => (
                  <div key={a.key}>
                    <dt>{a.label}</dt>
                    <dd>{a.value}</dd>
                  </div>
                ))}
            </dl>

            <BuyButtons p={p} />
            {p.inStock && <PincodeCheck />}

            <dl className="terms">
              <div>
                <dt>Included</dt>
                <dd>{p.box.join(", ")}</dd>
              </div>
              {boxMissing(p) && (
                <div>
                  <dt>Missing</dt>
                  <dd>Original box</dd>
                </div>
              )}
              <div>
                <dt>Delivery</dt>
                <dd>
                  {TERMS.delivery}. {TERMS.deliveryText}
                </dd>
              </div>
              <div>
                <dt>Warranty</dt>
                <dd>
                  {openBox ? TERMS.openBoxWarranty : TERMS.usedWarranty}. {openBox ? TERMS.openBoxWarrantyText : TERMS.usedWarrantyText}{" "}
                  <Link href={openBox ? "/policies/detec-unboxed" : "/policies/used-goods"}>Read the policy</Link>
                </dd>
              </div>
              <div>
                <dt>Returns</dt>
                <dd>
                  {TERMS.returnsText} <Link href="/policies/returns">Returns policy</Link>
                </dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>
                  {TERMS.payment}. {TERMS.paymentText}
                </dd>
              </div>
              <div>
                <dt>See it first</dt>
                <dd>
                  {STORE.hours}, at our store in Mansarovar Garden, Delhi. <a href={STORE.maps}>Get directions</a>
                </dd>
              </div>
            </dl>
          </div>

          <section className="report">
            <h2>Condition of unit {p.id}</h2>
            <p>
              <strong>{p.grade}.</strong> {GRADES[p.grade]}
            </p>
            <h3>Marks and defects</h3>
            {p.defects.length ? (
              <ul className="defects">
                {p.defects.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : (
              <p>None found.</p>
            )}
            <h3>Inspection results</h3>
            <dl className="plain">
              {p.checks.map(([area, result]) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>{result}</dd>
                </div>
              ))}
            </dl>
            <details>
              <summary>Everything we check in {dept.name}</summary>
              <ul>
                {dept.checklist.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
            <details>
              <summary>Specifications</summary>
              <dl className="plain">
                {p.specs.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </section>
        </div>
      </div>

      <section className="wrap section">
        <div className="head">
          <h2>More in {dept.name}</h2>
          <Link href={`/shop?dept=${p.dept}`}>See all</Link>
        </div>
        <div className="grid grid-5">
          {similar(p).map((o) => (
            <ProductCard key={o.slug} p={o} />
          ))}
        </div>
      </section>
      <RecentlyViewed current={p.slug} />
    </>
  );
}
