export const STORE = {
  company: "Detech Devices Pvt. Ltd.",
  gstin: "07AAACD2566K1ZL",
  phone: "+91 99716 82788",
  tel: "tel:+919971682788",
  whatsapp: "919971682788",
  email: "support@detec.in",
  /** The address Detec's policies give for orders, returns and cancellations. */
  salesEmail: "sales@detec.in",
  instagram: "https://www.instagram.com/detec.in/",
  facebook: "https://www.facebook.com/detecdevice",
  youtube: "https://www.youtube.com/channel/UCwDbto4YinitFWmscyZmyBA",
  /** Customer accounts live on Detec's Shopify store. */
  login: "https://detec.in/account/login",
  address: ["C-6, Mansarovar Garden", "Behind Jageer Hotel, near Mayapuri Metro Station", "New Delhi 110015"],
  maps: "https://www.google.com/maps/search/?api=1&query=Detec%2C%20C-6%20Mansarovar%20Garden%2C%20New%20Delhi%20110015",
  hours: "Monday to Saturday, 10 am to 7 pm",
};

/** True while listings, prices, unit IDs and inspection results are invented. Keeps search engines out. */
export const SAMPLE_DATA = true;

// From Detec's published policies. Every page reads the terms from here, so they cannot disagree.
export const TERMS = {
  usedWarranty: "100-day Detec warranty",
  usedWarrantyText: "It covers manufacturing defects and functional faults, but not drops, water or misuse.",
  openBoxWarranty: "Full brand warranty",
  openBoxWarrantyText: "The brand sets the length, cover and service process.",
  returns: "Returns within 10 days",
  returnsText: "Ask within 10 days of delivery if it arrives damaged, defective, with parts missing, or different from its listing.",
  delivery: "Free standard delivery in India",
  deliveryText: "Dispatched in 1 to 5 business days by Delhivery or DTDC.",
  payment: "UPI, cards, net banking, wallets and PayPal",
  paymentText: "Cash on delivery in select locations, with a small advance to confirm the order. Bajaj no-cost EMI on eligible products.",
};

export const PAYMENTS = ["UPI", "Visa", "Mastercard", "RuPay", "PayPal", "Net banking", "Paytm", "Amazon Pay", "Bajaj EMI", "Cash on delivery"];

/** Detec's own five steps, from its trust and used-goods policies. */
export const JOURNEY = [
  ["Procurement", "We buy the stock ourselves, from sources we have verified."],
  ["Refurbishment", "Our team repairs, cleans and resets each used item."],
  ["Quality assurance", "Two stages: an inspection for faults and damage, then a full test again after refurbishment."],
  ["Warranty", "100 days from Detec on used products. The full brand warranty on open box."],
  ["Support", "The Delhi store answers calls and WhatsApp, before and after you buy."],
];

export const waLink = (text: string) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
