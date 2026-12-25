import type { Metadata } from "next";
import Link from "next/link";
import { STORE, waLink } from "@/lib/store";

export const metadata: Metadata = { title: "Your account" };

export default function Account() {
  return (
    <div className="wrap page">
      <h1>Your account</h1>
      <p className="lead">Log in to see your orders and saved addresses. If you have bought from detec.in before, use the same email address.</p>
      <p className="btns">
        <a className="btn btn-primary" href={STORE.login}>
          Log in or sign up
        </a>
        <Link className="btn btn-ghost" href="/wishlist">
          Your wishlist
        </Link>
      </p>
      <section>
        <h2>Track an order without logging in</h2>
        <p>
          Your tracking number is in the email we send when the order ships. If you can&apos;t find it, <a href={waLink("Hi Detec, please help me track my order. My order number is ")}>send us your order number on WhatsApp</a>.
        </p>
      </section>
    </div>
  );
}
