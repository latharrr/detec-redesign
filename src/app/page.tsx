import { MagnifyingGlass, Plus } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { Journey } from "@/components/Journey";
import { ProductCard } from "@/components/ProductCard";
import { RecentlyViewed } from "@/components/Shelf";
import { brandsOf, deptById, DEPARTMENTS, proof } from "@/lib/departments";
import { mixed } from "@/lib/filter";
import { bySlug, fullName, GRADES, HERO, photo, PRODUCTS } from "@/lib/products";
import { inr, STORE } from "@/lib/store";

const inStock = mixed(PRODUCTS.filter((p) => p.inStock));
const newest = inStock.filter((p) => !HERO.includes(p.slug)).slice(0, 10);
const sold = PRODUCTS.filter((p) => !p.inStock).slice(0, 5);
const cameras = deptById("cameras")!;
const cameraPicks = inStock.filter((p) => p.dept === "cameras" && !HERO.includes(p.slug) && !newest.includes(p)).slice(0, 4);

// Cameras have their own section, so these lists carry the rest of the shop.
const COUNTERS = (["computing", "tools", "home", "electronics", "security", "bathroom"] as const).map((id) => ({
  dept: deptById(id)!,
  items: inStock.filter((p) => p.dept === id && !HERO.includes(p.slug)).slice(0, 3),
}));

const TILES = [
  ...DEPARTMENTS.map((d) => ({ name: d.name, href: `/shop?dept=${d.id}`, img: d.tile })),
  { name: "Open Box", href: "/shop?grade=Open+Box", img: "instant-pot-duo-1" },
  { name: "Sell Your Gear", href: "/sell", img: "sony-a7c-1" },
];

const FAQS = [
  ["What is the difference between used and open box?", "Used products have had an owner, so we test and grade them. Open box products are original and unused. The box was opened or is marked, and the full brand warranty applies."],
  ["What does the warranty cover?", "Used products carry a 100-day limited warranty on manufacturing defects and functional faults. Drops, water and misuse are not covered. Open box products follow the brand's own warranty terms."],
  ["Can I return something?", "Yes, if you ask within 10 days of delivery and it arrived damaged, defective, with parts missing or different from its listing. Changing your mind is not covered, so ask us anything before you buy."],
  ["How long does delivery take?", "Orders leave us in 1 to 5 business days by Delhivery or DTDC. Standard delivery is free across India, and same-day delivery is available in Delhi NCR."],
  ["Can I pay cash on delivery?", "In select locations. We ask for a small advance to confirm the order, and tell you the amount first."],
];

export default function Home() {
  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <h1>Used and open-box cameras, laptops, tools and more</h1>
          <p>Every product is inspected twice and sold with a warranty. Detec has made security equipment since 1986.</p>
          <form action="/shop" className="hero-search" role="search">
            <MagnifyingGlass size={20} aria-hidden />
            <input type="search" name="q" aria-label="Search products" placeholder="Search cameras, laptops, tools and more." />
            <button className="btn btn-primary">Search</button>
          </form>
          <p className="btns">
            <Link className="btn btn-primary" href="/shop">
              Shop all
            </Link>
            <Link className="btn btn-ghost" href="/shop?grade=Open+Box">
              Open-box deals
            </Link>
          </p>
        </div>
        <div className="mosaic">
          {HERO.map((slug, i) => {
            const p = bySlug(slug)!;
            return (
              <Link key={slug} href={`/product/${slug}`} className="tile">
                <Image src={photo(p)} alt="" fill preload={i === 0} sizes={i ? "(max-width: 860px) 50vw, 300px" : "(max-width: 860px) 100vw, 560px"} />
                <span className="price-tag">
                  <span>{fullName(p)}</span>
                  <strong>{inr(p.price)}</strong>
                  <small>
                    {p.grade}, {p.id}
                  </small>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <nav className="wrap aisles" aria-label="Categories">
        {TILES.map((t) => (
          <Link key={t.name} href={t.href}>
            <Image className="tile" src={`/products/${t.img}.webp`} alt="" width={200} height={200} sizes="(max-width: 860px) 30vw, 130px" />
            {t.name}
          </Link>
        ))}
      </nav>

      <section className="wrap section">
        <div className="head">
          <h2>New in the shop</h2>
          <Link href="/shop?sort=newest">See all new stock</Link>
        </div>
        <div className="grid grid-5">
          {newest.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </section>

      <section className="wrap section speciality">
        <div>
          <h2>Cameras are our speciality</h2>
          <p>Bodies, lenses, action cameras and the parts that go with them. Shutter counts are on the listing wherever the camera records one.</p>
          <p className="pills">
            {cameras.subs.map((s) => (
              <Link key={s} className="chip" href={`/shop?dept=cameras&sub=${encodeURIComponent(s)}`}>
                {s}
              </Link>
            ))}
          </p>
          <p className="pills">
            {brandsOf("cameras", PRODUCTS)
              .slice(0, 7)
              .map((b) => (
                <Link key={b} className="chip" href={`/shop?dept=cameras&brand=${encodeURIComponent(b)}`}>
                  {b}
                </Link>
              ))}
          </p>
          <Link className="btn btn-ghost" href="/shop?dept=cameras">
            Shop cameras and lenses
          </Link>
        </div>
        <div className="grid grid-4">
          {cameraPicks.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </section>

      <section className="band" id="trust">
        <div className="wrap trust">
          <div>
            <h2>Making security equipment in India since 1986</h2>
            <p>
              {STORE.company} builds door frame metal detectors, hand held metal detectors and searchlights. The used and open-box shop is run by the same company, from the same Delhi address.
            </p>
            <Link className="btn btn-light" href="/can-we-trust-detec">
              Can We Trust Detec?
            </Link>
          </div>
          <Journey />
        </div>
      </section>

      <section className="wrap section">
        <h2>From the other counters</h2>
        <div className="counters">
          {COUNTERS.map(({ dept, items }) => (
            <div key={dept.id}>
              <div className="head">
                <h3>{dept.name}</h3>
                <Link href={`/shop?dept=${dept.id}`}>See all</Link>
              </div>
              <ul>
                {items.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/product/${p.slug}`}>
                      <Image className="tile" src={photo(p)} alt="" width={144} height={144} sizes="72px" />
                      <span>
                        <strong>{fullName(p)}</strong>
                        <small>
                          {p.grade}, {proof(p)}
                        </small>
                      </span>
                      <span className="price">{inr(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section conditions">
        <div>
          <h2>What the condition labels mean</h2>
          <dl className="plain">
            {Object.entries(GRADES).map(([grade, text]) => (
              <div key={grade}>
                <dt>
                  <Link className="grade" href={`/shop?grade=${encodeURIComponent(grade)}`}>
                    {grade}
                  </Link>
                </dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>Watch us open the boxes</h2>
          <p>We post unboxing videos on Instagram, so you can see how products arrive and what comes with them.</p>
          <p className="btns">
            <a className="btn btn-ghost" href={STORE.instagram}>
              Unboxing videos
            </a>
            <Link className="btn btn-ghost" href="/policies/detec-unboxed">
              Detec Unboxed Policy
            </Link>
          </p>
          <h2>Sell what you no longer use</h2>
          <p>Cameras, laptops, tools or sealed kitchen and bathroom products. Send photos and we reply on WhatsApp with a price.</p>
          <Link className="btn btn-ghost" href="/sell">
            Sell Your Gear
          </Link>
        </div>
      </section>

      <section className="wrap section">
        <div className="head">
          <h2>Recently sold</h2>
          <p className="muted">Ask us if you want the next one.</p>
        </div>
        <div className="grid grid-5">
          {sold.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="wrap section faq" id="faq">
        <div>
          <h2>Before you buy</h2>
          <address>
            {STORE.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </address>
          <p>{STORE.hours}. Message first and we will keep the product ready for you to see.</p>
          <p className="btns">
            <a className="btn btn-ghost" href={STORE.maps}>
              Directions and Google reviews
            </a>
          </p>
        </div>
        <div>
          {FAQS.map(([q, a]) => (
            <details key={q} name="faq">
              <summary>
                {q}
                <Plus size={18} aria-hidden />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
