"use client";

import { useState } from "react";
import { deliveryFor } from "@/lib/pincode";

export function PincodeCheck() {
  const [pin, setPin] = useState("");
  const [checked, setChecked] = useState("");
  const result = deliveryFor(checked);
  return (
    <form
      className="pin"
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(pin.trim() || "empty");
      }}
      noValidate
    >
      <label htmlFor="pin">Check delivery to your PIN code</label>
      <div>
        <input id="pin" inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="110015" value={pin} onChange={(e) => setPin(e.target.value)} aria-describedby="pin-result" aria-invalid={checked !== "" && !result} />
        <button className="btn btn-ghost">Check</button>
      </div>
      <p id="pin-result" aria-live="polite" className={checked && !result ? "error" : "hint"}>
        {result ? (
          <>
            <strong>{result.title}.</strong> {result.text}
          </>
        ) : (
          checked && "Enter a 6-digit PIN code."
        )}
      </p>
    </form>
  );
}
