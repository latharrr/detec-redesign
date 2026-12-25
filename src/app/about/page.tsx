import type { Metadata } from "next";
import Link from "next/link";
import { STORE } from "@/lib/store";

export const metadata: Metadata = { title: "About Detec", description: "An Indian manufacturer of security equipment since 1986, now also selling used and open-box products from Delhi." };

export default function About() {
  return (
    <div className="wrap page">
      <h1>About Detec</h1>
      <p className="lead">{STORE.company} is an Indian manufacturing company that has made security equipment since 1986.</p>
      <section>
        <h2>What we make</h2>
        <p>Door frame metal detectors, hand held metal detectors and searchlights, sold under our own registered trademark, Detec.</p>
      </section>
      <section>
        <h2>What else we sell</h2>
        <p>
          Used and open-box products. Cameras and lenses are our largest range. We also sell <Link href="/shop?dept=computing">laptops and phones</Link>, <Link href="/shop?dept=electronics">electronics</Link>, <Link href="/shop?dept=tools">tools</Link>, <Link href="/shop?dept=security">security cameras</Link>, and <Link href="/shop?dept=home">kitchen</Link> and <Link href="/shop?dept=bathroom">bathroom</Link> products.
        </p>
        <p>
          We buy the stock ourselves and check it in two stages. <Link href="/can-we-trust-detec">See how the checks work</Link>.
        </p>
      </section>
      <section>
        <h2>Company details</h2>
        <dl className="plain">
          <div>
            <dt>Company</dt>
            <dd>{STORE.company}</dd>
          </div>
          <div>
            <dt>GSTIN</dt>
            <dd>{STORE.gstin}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{STORE.address.join(", ")}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
