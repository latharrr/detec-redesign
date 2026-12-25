"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { CartLine, CartTotal, useCart } from "@/components/Cart";
import { fullName } from "@/lib/products";
import { isMobile } from "@/lib/sell";
import { isPincode } from "@/lib/pincode";
import { inr, waLink } from "@/lib/store";

const FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", bad: (v: string) => v.length < 2 && "Enter your name." },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", bad: (v: string) => !isMobile(v) && "Enter a 10-digit Indian mobile number." },
  { name: "address", label: "Delivery address", autoComplete: "street-address", bad: (v: string) => v.length < 8 && "Enter the full address." },
  { name: "pincode", label: "PIN code", inputMode: "numeric" as const, autoComplete: "postal-code", bad: (v: string) => !isPincode(v) && "Enter a 6-digit PIN code." },
  { name: "gstin", label: "GSTIN (optional)", autoComplete: "off", bad: (v: string) => v !== "" && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(v) && "Enter a 15-character GSTIN, or leave it empty." },
];

const PAY = ["UPI", "Card", "Net banking", "PayPal", "Wallet", "Bajaj no-cost EMI", "Cash on delivery"];

// shortcut: there is no payment gateway, so the order goes to Detec on WhatsApp. Add Razorpay (or similar) to take payment here.
export function CheckoutView() {
  const { lines, total } = useCart();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  if (!lines.length) {
    return (
      <div className="wrap checkout">
        <h1>Checkout</h1>
        <div className="empty">
          <h2>Your bag is empty</h2>
          <p>Add something from the shop and come back here to order it.</p>
          <Link className="btn btn-primary" href="/shop">
            Shop all
          </Link>
        </div>
      </div>
    );
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    const found = Object.fromEntries(FIELDS.flatMap((f) => { const m = f.bad(get(f.name)); return m ? [[f.name, m]] : []; }));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();

    const link = waLink(
      ["Hi Detec, I would like to order:", ...lines.map(({ p, qty }) => `${qty} x ${fullName(p)}, ${p.grade}, unit ${p.id}, ${inr(p.price * qty)}`), `Total: ${inr(total)}`, `Payment: ${get("payment")}`, "", get("name"), get("phone"), `${get("address")}, ${get("pincode")}`, ...(get("gstin") ? [`GSTIN: ${get("gstin").toUpperCase()}`] : [])].join("\n"),
    );
    setOrder(link);
    window.open(link, "_blank", "noopener");
  }

  return (
    <div className="wrap checkout">
      <h1>Checkout</h1>
      <div className="checkout-body">
        <form ref={formRef} className="form form-one" onSubmit={submit} noValidate>
          {FIELDS.map(({ name, label, bad, ...props }) => (
            <div className="field" key={name}>
              <label htmlFor={name}>{label}</label>
              <input id={name} name={name} {...props} aria-required={name !== "gstin"} aria-invalid={!!errors[name]} aria-describedby={`${name}-help`} />
              <p id={`${name}-help`} className={errors[name] ? "error" : "hint"}>
                {errors[name] ?? (name === "gstin" && "For a GST invoice in your company's name.")}
              </p>
            </div>
          ))}
          <div className="field">
            <label htmlFor="payment">How will you pay?</label>
            <select id="payment" name="payment" aria-describedby="payment-help">
              {PAY.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <p id="payment-help" className="hint">
              Cash on delivery needs a small advance and is not available everywhere. EMI is for eligible products.
            </p>
          </div>
          <button className="btn btn-primary">
            <WhatsappLogo size={20} aria-hidden />
            Place order on WhatsApp
          </button>
          <div aria-live="polite">
            {order && (
              <p className="hint">
                Your order is ready to send in WhatsApp. Nothing opened? <a href={order}>Open it here</a>.
              </p>
            )}
          </div>
        </form>
        <aside className="summary tile" aria-label="Order summary">
          <ul className="lines">
            {lines.map((l) => (
              <CartLine key={l.p.slug} {...l} />
            ))}
          </ul>
          <CartTotal total={total} />
          <p className="muted small">You pay nothing on this page. We confirm each item is still available, then send a secure payment link.</p>
        </aside>
      </div>
    </div>
  );
}
