"use client";

import { useState } from "react";

export function Newsletter() {
  const [status, setStatus] = useState<"" | "sending" | "done">("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      if (res.ok) return setStatus("done");
      setError((await res.json()).error);
    } catch {
      setError("Sign-up did not go through. Message us on WhatsApp instead.");
    }
    setStatus("");
  }

  return (
    <form className="newsletter" onSubmit={submit} noValidate>
      <label htmlFor="newsletter">New stock by email</label>
      {status !== "done" && (
        <div>
          <input id="newsletter" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!error} aria-describedby="newsletter-help" />
          <button className="btn btn-primary" disabled={status === "sending"}>
            Sign up
          </button>
        </div>
      )}
      <p id="newsletter-help" className={error ? "error" : "hint"} aria-live="polite">
        {error || (status === "done" ? "You are on the list." : "")}
      </p>
    </form>
  );
}
