import type { Metadata } from "next";
import Link from "next/link";
import { Journey } from "@/components/Journey";
import { DEPARTMENTS } from "@/lib/departments";
import { STORE, TERMS } from "@/lib/store";

export const metadata: Metadata = {
  title: "Can We Trust Detec?",
  description: "Who runs Detec, how used products are checked, and what happens if something is wrong.",
};

export default function Trust() {
  return (
    <div className="wrap page">
      <h1>Can We Trust Detec?</h1>
      <p className="lead">
        Detec is run by {STORE.company}, which has made security equipment in India since 1986: door frame metal detectors, hand held metal detectors and searchlights. You can visit the store, call it, and look up its GSTIN, {STORE.gstin}.
      </p>
      <section>
        <h2>What happens before a product is listed</h2>
        <Journey />
      </section>
      <section>
        <h2>What we check, by category</h2>
        <div className="checks">
          {DEPARTMENTS.map((d) => (
            <details key={d.id} name="checks">
              <summary>{d.name}</summary>
              <ul>
                {d.checklist.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
      <section>
        <h2>If something is wrong</h2>
        <p>{TERMS.returnsText}</p>
        <p>
          Used products carry a {TERMS.usedWarranty}. {TERMS.usedWarrantyText} Open box products keep the full brand warranty.
        </p>
        <p>
          Read the <Link href="/policies/used-goods">used goods</Link>, <Link href="/policies/detec-unboxed">Detec Unboxed</Link> and <Link href="/policies/returns">returns</Link> policies.
        </p>
      </section>
      <section>
        <h2>Check us before you pay</h2>
        <p>Ask on WhatsApp for photos or a video of the exact unit, with its unit ID in the frame. Or see it at the store.</p>
        <p>
          Read what customers say on <a href={STORE.maps}>Google Maps</a>, and see unboxing videos on <a href={STORE.instagram}>Instagram</a>.
        </p>
      </section>
    </div>
  );
}
