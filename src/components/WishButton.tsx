"use client";

import { Heart } from "@phosphor-icons/react";
import { wishlist } from "@/lib/stored";

export function WishButton({ slug, name, label }: { slug: string; name: string; label?: boolean }) {
  const saved = wishlist.use();
  const on = saved.includes(slug);
  return (
    <button
      type="button"
      className={label ? "btn btn-ghost btn-small" : "wish"}
      aria-pressed={on}
      aria-label={`Save ${name} to wishlist`}
      onClick={() => wishlist.write(on ? saved.filter((s) => s !== slug) : [slug, ...saved])}
    >
      <Heart size={18} weight={on ? "fill" : "regular"} aria-hidden />
      {label && (on ? "Saved" : "Save")}
    </button>
  );
}
