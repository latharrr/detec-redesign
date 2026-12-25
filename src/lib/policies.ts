import legal from "./legal.json" with { type: "json" };
import { STORE } from "./store.ts";

type Section = [heading: string, body: string[]];
export type Policy = { slug: string; title: string; short: string; sections: Section[] };

const mail = STORE.salesEmail;

// Detec's published policies. Terms, privacy and trademarks are its own text; the rest is the same rules in shorter words.
export const POLICIES: Policy[] = [
  {
    slug: "used-goods", title: "Used Goods Policy", short: "Used goods",
    sections: [
      ["Where the stock comes from", ["Detec buys every used product itself, from sources it has verified. We do not list other sellers' stock."]],
      ["Two-stage quality check", ["Stage 1, initial inspection: we look for defects, damage and functional problems, and test hardware, software and overall performance.", "Stage 2, final validation: after refurbishment we test the product again. Only products that pass both stages are listed."]],
      ["What each listing tells you", ["The condition, visible wear, any refurbished parts, and whether everything works."]],
      ["Warranty", ["100 days, limited, on used and refurbished products. It covers manufacturing defects and functional faults. It does not cover damage from mishandling or misuse."]],
      ["Returns", ["Ask within 10 days of delivery if the product does not match its description or does not work as expected. The Returns Policy sets out the terms."]],
      ["The law", ["We follow the Consumer Protection Act, 2019, including your right to accurate product information and to return defective products."]],
    ],
  },
  {
    slug: "detec-unboxed", title: "Detec Unboxed Policy", short: "Detec Unboxed",
    sections: [
      ["What open box means here", ["The product is original and has never been used. Its box may be opened, dented, scratched or slightly damaged. The product inside is new.", "We never sell a used product as open box."]],
      ["Checks", ["Open box products go through the same two stages as used ones: an initial inspection and a final validation."]],
      ["Warranty", ["The full brand warranty applies. Its length, cover and service process follow the brand's own terms for that product."]],
    ],
  },
  {
    slug: "returns", title: "Returns, Refunds and Cancellations", short: "Returns and refunds",
    sections: [
      ["When you can return a product", ["Ask within 10 days of delivery if it arrives damaged, defective, with parts or accessories missing, or different from its listing.", "Choosing the wrong model or colour, or changing your mind, is not covered."]],
      ["How to ask", [`Email ${mail} before you send anything back. If we accept the return, we send you a shipping label and instructions. Items sent without a request are not accepted.`, "For phones, tablets, laptops and large appliances we may send a technician to look at the fault first."]],
      ["What to send back", ["The product in the condition you received it, with its box, manual, warranty card and every accessory it came with. Remove your personal data from any device first."]],
      ["What cannot be returned", ["Products marked non-returnable on their page, sale items, gift cards, custom orders, personal care goods, perishable goods and hazardous materials.", "If a non-returnable product arrives damaged or defective, contact us within 10 days of delivery."]],
      ["Replacement or refund", ["We replace a product only when the exact same item is in stock. Otherwise we refund you.", "We inspect the return, tell you whether the refund is approved, and pay it to your original payment method. Cash on delivery orders are refunded by NEFT to a bank account in the buyer's own name."]],
      ["Cancelling an order", [`Email ${mail} with your order number.`, "Cash on delivery, within 2 hours of ordering: no charge.", "Cash on delivery, after 2 hours: the booking amount is not refunded.", "Prepaid, not yet shipped: 10% of the order value.", "Prepaid and shipped: 10% of the order value or ₹400, whichever is higher.", "Prepaid, and bought or made specially for you: 20% of the order value or ₹800, whichever is higher. The balance is refunded once the product is sold to someone else."]],
    ],
  },
  {
    slug: "shipping", title: "Shipping Policy", short: "Shipping",
    sections: [
      ["Standard delivery", ["Free within India, including bulky and heavy items. We dispatch in 1 to 5 business days by Delhivery or DTDC, depending on your location."]],
      ["Delhi NCR", ["Local delivery is free, and same-day delivery is available."]],
      ["Priority Dispatch", ["An optional paid service for eligible prepaid orders. You do not need it for standard delivery."]],
      ["Cash on delivery", ["We ask for a token advance to confirm the order, and tell you the amount before we confirm. It is not a shipping charge."]],
      ["Store pickup", [`Collect from Delhi, ${STORE.hours}. We email or call when your order is ready. Bring your order confirmation. You can ask for a discount when you pick up.`]],
      ["Outside India", [`We ship to supported destinations. Email ${mail} with the product, country and postal code to check. Import duties and carrier fees may apply.`]],
      ["Tracking", ["You get a tracking number by email when the order ships. Allow 48 hours for it to start working. If the order has not arrived within 5 days of that email, contact us with your order number."]],
    ],
  },
  {
    slug: "payment", title: "Payment Policy", short: "Payment",
    sections: [
      ["How you can pay", ["UPI: Google Pay, PhonePe, Paytm or any UPI app.", "Cards: Visa, Mastercard, RuPay and others, debit or credit.", "Net banking, PayPal, and wallets including Paytm and Amazon Pay.", "Cash on delivery in select locations, with a token advance."]],
      ["EMI", ["Bajaj no-cost EMI is available on eligible products. Terms apply, so ask us about the product you want before you order."]],
      ["Security", ["Payments run through RBI-compliant payment processors, over an encrypted connection."]],
    ],
  },
  { slug: "privacy", title: "Privacy Policy", short: "Privacy", sections: legal.privacy as Section[] },
  { slug: "terms", title: "Terms and Conditions", short: "Terms", sections: legal.terms as Section[] },
  { slug: "trademarks", title: "Trademarks and Copyrights Policy", short: "Trademarks and copyright", sections: legal.trademarks as Section[] },
];
