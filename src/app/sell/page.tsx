import type { Metadata } from "next";
import { STORE } from "@/lib/store";
import { SellForm } from "./SellForm";

export const metadata: Metadata = {
  title: "Sell your gear",
  description: "Sell cameras, laptops, phones, electronics, tools and home products. Send a few photos and we reply with an offer on WhatsApp.",
};

export default async function Sell({ searchParams }: PageProps<"/sell">) {
  const { kind } = await searchParams;
  return (
    <div className="wrap sell">
      <div className="sell-intro">
        <h1>Sell your gear</h1>
        <p>Cameras, laptops, tools, kitchen and bathroom products. Used, or bought and never opened.</p>
        <ol className="next">
          <li>
            <strong>Offer</strong>
            <span>We look at your photos and reply on WhatsApp with a price.</span>
          </li>
          <li>
            <strong>Handover</strong>
            <span>If you accept, bring it to the Delhi store or ask us about collection.</span>
          </li>
          <li>
            <strong>Check and payment</strong>
            <span>We check the product against your photos, then pay you.</span>
          </li>
        </ol>
        <p className="muted">
          Prefer to talk? Call <a href={STORE.tel}>{STORE.phone}</a>, {STORE.hours}.
        </p>
      </div>
      <SellForm initial={typeof kind === "string" ? kind : undefined} />
    </div>
  );
}
