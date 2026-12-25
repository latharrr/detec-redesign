"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { waLink } from "@/lib/store";

/** Hidden at checkout, where the order button already opens WhatsApp. */
export function WhatsAppButton() {
  if (usePathname() === "/checkout") return null;
  return (
    <a className="wa" href={waLink("Hi Detec, I have a question.")} target="_blank" rel="noreferrer" aria-label="Chat with Detec on WhatsApp">
      <WhatsappLogo size={28} weight="fill" aria-hidden />
    </a>
  );
}
