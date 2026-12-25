import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { STORE, waLink } from "@/lib/store";

export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp, email or visit the Detec store in Mansarovar Garden, New Delhi." };

export default function Contact() {
  return (
    <div className="wrap page">
      <h1>Contact Detec</h1>
      <p className="lead">WhatsApp is best for product questions, because we can send photos. If you have a unit ID or order number, include it.</p>
      <p className="btns">
        <a className="btn btn-wa" href={waLink("Hi Detec, I have a question.")} target="_blank" rel="noreferrer">
          <WhatsappLogo size={20} aria-hidden />
          Chat on WhatsApp
        </a>
        <a className="btn btn-ghost" href={STORE.tel}>
          Call {STORE.phone}
        </a>
      </p>
      <section>
        <dl className="plain">
          <div>
            <dt>Hours</dt>
            <dd>{STORE.hours}</dd>
          </div>
          <div>
            <dt>Orders, returns and cancellations</dt>
            <dd>
              <a href={`mailto:${STORE.salesEmail}`}>{STORE.salesEmail}</a>
            </dd>
          </div>
          <div>
            <dt>Other help</dt>
            <dd>
              <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
            </dd>
          </div>
          <div>
            <dt>Store and pickup</dt>
            <dd>
              {STORE.address.join(", ")}. <a href={STORE.maps}>Get directions</a>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
