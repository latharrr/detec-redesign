"use client";

import { CheckCircle, UploadSimple, X } from "@phosphor-icons/react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { checkSell, MAX_PHOTOS, SELL_KINDS, type SellErrors, type SellField } from "@/lib/sell";
import { waLink } from "@/lib/store";

type Shot = { file: File; url: string };

export function SellForm({ initial }: { initial?: string }) {
  const [kindId, setKindId] = useState(initial);
  const kind = SELL_KINDS.find((k) => k.id === kindId);
  const [errors, setErrors] = useState<SellErrors>({});
  const [shots, setShots] = useState<Shot[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [sent, setSent] = useState<{ reference: string; model: string } | null>(null);
  const [fallback, setFallback] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const showErrors = (next: SellErrors) => {
    setErrors(next);
    const first = Object.keys(next)[0];
    formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.delete("photos");
    shots.forEach((s) => form.append("photos", s.file));
    const { errors: found } = checkSell(form);
    if (Object.keys(found).length) return showErrors(found);

    setErrors({});
    setStatus("sending");
    const get = (k: string) => String(form.get(k) ?? "");
    try {
      const res = await fetch("/api/sell", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok) {
        shots.forEach((s) => URL.revokeObjectURL(s.url));
        return setSent({ reference: data.reference, model: get("model") });
      }
      if (data.errors) {
        setStatus("idle");
        return showErrors(data.errors);
      }
      throw new Error("Unexpected response");
    } catch {
      setFallback(waLink(`Hi Detec, I want to sell my ${get("model")}. ${kind!.fields.filter((f) => get(f.name)).map((f) => `${f.label}: ${get(f.name)}. `).join("")}Expected price: ${get("price")}. My name is ${get("name")}.`));
      setStatus("failed");
    }
  }

  const addPhotos = (files: FileList | null) => {
    const next = [...(files ?? [])].slice(0, MAX_PHOTOS - shots.length).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setShots([...shots, ...next]);
    setErrors(({ photos: _, ...rest }) => rest);
  };
  const removePhoto = (shot: Shot) => {
    URL.revokeObjectURL(shot.url);
    setShots(shots.filter((s) => s !== shot));
  };

  if (sent) {
    return (
      <div className="sent">
        <CheckCircle size={40} weight="fill" aria-hidden />
        <h2 ref={doneRef} tabIndex={-1}>
          We have your details
        </h2>
        <p>We will look at the photos of your {sent.model} and send an offer on WhatsApp.</p>
        <p className="muted">Reference {sent.reference}</p>
        <Link className="btn btn-ghost" href="/shop">
          Browse the shop
        </Link>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {!props.required && <span className="muted"> (optional)</span>}
      </label>
      <input id={name} name={name} aria-invalid={!!errors[name]} aria-describedby={`${name}-help`} {...props} required={undefined} aria-required={props.required} />
      <p id={`${name}-help`} className={errors[name] ? "error" : "hint"}>
        {errors[name] ?? hint}
      </p>
    </div>
  );

  const select = ({ name, label, options = [] }: SellField) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue="" aria-required aria-invalid={!!errors[name]} aria-describedby={`${name}-help`}>
        <option value="" disabled>
          Choose one
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <p id={`${name}-help`} className="error">
        {errors[name]}
      </p>
    </div>
  );

  return (
    <form ref={formRef} className="form" onSubmit={submit} noValidate>
      <fieldset className="kinds">
        <legend>What are you selling?</legend>
        <div>
          {SELL_KINDS.map((k) => (
            <label key={k.id}>
              <input
                type="radio"
                name="kind"
                value={k.id}
                checked={k.id === kindId}
                onChange={() => {
                  setKindId(k.id);
                  setErrors({});
                }}
              />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      {kind && (
        <>
          {field("model", "Brand and model", { required: true }, `For example, ${kind.example}.`)}
          {kind.fields.map((f) => (
            <Fragment key={kind.id + f.name}>{f.options ? select(f) : field(f.name, f.label, { required: f.required, inputMode: f.number || f.percent ? "numeric" : undefined }, f.hint)}</Fragment>
          ))}
          {field("price", "Expected price (₹)", { required: true, inputMode: "numeric" })}
          {field("name", "Name", { required: true, autoComplete: "name" })}
          {field("phone", "Phone", { required: true, type: "tel", inputMode: "tel", autoComplete: "tel" })}
          {field("whatsapp", "WhatsApp number", { required: true, type: "tel", inputMode: "tel", autoComplete: "tel" }, "We send the offer here.")}

          <div className="field field-wide">
            <span id="photos-label" className="label">
              Photos
            </span>
            <div className="shots">
              {shots.map((s, i) => (
                <div key={s.url} className="shot">
                  {/* Local preview of a file on the visitor's device, so next/image does not apply. */}
                  <img src={s.url} alt={`Photo ${i + 1}`} />
                  <button type="button" className="icon-btn" onClick={() => removePhoto(s)} aria-label={`Remove photo ${i + 1}`}>
                    <X size={15} />
                  </button>
                </div>
              ))}
              {shots.length < MAX_PHOTOS && (
                <label className="shot-add">
                  <UploadSimple size={22} aria-hidden />
                  Add photos
                  <input
                    type="file"
                    name="photos"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                    multiple
                    aria-labelledby="photos-label"
                    aria-describedby="photos-help"
                    aria-invalid={!!errors.photos}
                    onChange={(e) => {
                      addPhotos(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
            <p id="photos-help" className={errors.photos ? "error" : "hint"}>
              {errors.photos ?? `${kind.photos} Up to ${MAX_PHOTOS} photos, 8 MB each.`}
            </p>
          </div>

          <div className="field-wide" aria-live="polite">
            {errors.form && <p className="error">{errors.form}</p>}
            {status === "failed" && (
              <p className="error">
                Your details did not reach us. Check your connection and try again, or <a href={fallback}>send them on WhatsApp</a>.
              </p>
            )}
          </div>
          <button className="btn btn-primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending" : "Send for an offer"}
          </button>
        </>
      )}
    </form>
  );
}
