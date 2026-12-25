export const isPincode = (v: string) => /^[1-9]\d{5}$/.test(v);

// Delhi, Gurugram, Faridabad, and Ghaziabad with Noida.
const NCR = ["110", "122", "121", "201"];

/** Says only what Detec's shipping policy promises, so there are no invented delivery dates. */
export function deliveryFor(pin: string) {
  if (!isPincode(pin)) return null;
  return NCR.some((p) => pin.startsWith(p))
    ? { title: "Free local delivery in Delhi NCR", text: "Same-day delivery is available. Ask us on WhatsApp to confirm today's slot." }
    : { title: "Free standard delivery", text: "Dispatched in 1 to 5 business days. You get a tracking number by email when it ships." };
}
