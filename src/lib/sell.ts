export type SellField = { name: string; label: string; hint?: string; options?: string[]; percent?: boolean; number?: boolean; required?: boolean };
export type SellKind = { id: string; label: string; example: string; photos: string; fields: SellField[] };

const WEAR = ["Like new", "Excellent", "Good", "Heavily used", "Not working"];
const UNUSED = ["Unused, box sealed", "Unused, box opened", "Lightly used", "Used, with marks", "Damaged"];
const COMPLETE = ["Everything the maker supplies", "Some parts or manuals missing", "Item only"];

const wear: SellField = { name: "condition", label: "Condition", options: WEAR, required: true };
const unused: SellField = { name: "condition", label: "Condition", options: UNUSED, required: true };
const complete: SellField = { name: "completeness", label: "Completeness", options: COMPLETE, required: true };
const extras: SellField = { name: "accessories", label: "Accessories included", hint: "Box, charger, cables, bill." };
const battery: SellField = { name: "battery", label: "Battery health (%)", percent: true, hint: "In your device's battery settings. Leave empty if you can't find it." };

export const SELL_KINDS: SellKind[] = [
  { id: "cameras", label: "Cameras & lenses", example: "Sony Alpha 7 III with 28-70mm", photos: "Front, back, top and the sensor or glass.", fields: [wear, { name: "shutter", label: "Shutter count", number: true, hint: "Not sure, or selling a lens? Leave it empty." }, extras] },
  { id: "electronics", label: "Electronics", example: "Sony WH-1000XM4", photos: "Front, back, ports and any marks.", fields: [wear, extras] },
  { id: "phones", label: "Phones & tablets", example: "iPhone 13", photos: "Screen on, back, sides and any marks.", fields: [wear, { name: "storage", label: "Storage", hint: "For example, 128 GB." }, battery, extras] },
  { id: "laptops", label: "Laptops", example: "MacBook Air M1", photos: "Screen on, keyboard, lid and base.", fields: [wear, { name: "memory", label: "RAM and storage", hint: "For example, 16 GB and 512 GB." }, battery, extras] },
  { id: "tools", label: "Tools & industrial", example: "Bosch GSB 18V-50", photos: "Both sides, the rating label and the accessories.", fields: [wear, { name: "platform", label: "Voltage or battery platform", hint: "For example, 18 V, or corded." }, { ...extras, hint: "Batteries, charger, case, bits, side handle." }] },
  { id: "security", label: "Security", example: "Hikvision 4 MP dome", photos: "Front, back, the model label and the connectors.", fields: [wear, { name: "quantity", label: "How many units", number: true, hint: "Leave empty for one." }, { ...extras, hint: "Adapter, mounts, cables, hard drive." }] },
  { id: "home", label: "Home & kitchen", example: "Nespresso Essenza", photos: "The box, the seal, the product and any marks.", fields: [unused, complete] },
  { id: "bathroom", label: "Bathroom & sanitary", example: "Grohe basin mixer", photos: "The box label, the finish up close and all parts.", fields: [unused, complete, { name: "finish", label: "Finish", hint: "For example, chrome or white." }] },
  { id: "other", label: "Something else", example: "Brand and model", photos: "A few clear photos from different sides.", fields: [wear, extras] },
];

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
export const MAX_PHOTOS = 6;
export const MAX_PHOTO = 8 * 1024 * 1024;
export const MAX_TOTAL = MAX_PHOTOS * MAX_PHOTO + 1024 * 1024;

export type SellErrors = Record<string, string>;

/** Indian mobile number, with or without +91 or a leading 0. */
export const isMobile = (v: string) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, ""));

const wholeNumber = (v: string) => /^\d{1,8}$/.test(v.replace(/[,\s₹]/g, ""));

/** Runs in the browser before sending and again on the server. Only the chosen category's fields are kept. */
export function checkSell(form: FormData): { errors: SellErrors; photos: File[]; fields: Record<string, string> } {
  const errors: SellErrors = {};
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const kind = SELL_KINDS.find((k) => k.id === get("kind"));
  if (!kind) errors.kind = "Choose what you are selling.";
  if (get("model").length < 2) errors.model = "Tell us the brand and model.";
  for (const f of kind?.fields ?? []) {
    const v = get(f.name);
    if (f.required && !v) errors[f.name] = "Choose the closest option.";
    else if (v && f.options && !f.options.includes(v)) errors[f.name] = "Choose one from the list.";
    else if (v && f.number && !wholeNumber(v)) errors[f.name] = "Use numbers only, or leave this empty.";
    else if (v && f.percent && !(/^\d{1,3}$/.test(v.replace("%", "")) && parseInt(v) >= 1 && parseInt(v) <= 100)) errors[f.name] = "Enter a number from 1 to 100, or leave this empty.";
  }
  if (!wholeNumber(get("price")) || !Number(get("price").replace(/\D/g, ""))) errors.price = "Enter the price you expect in rupees.";

  const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (!photos.length) errors.photos = "Add at least one photo.";
  else if (photos.length > MAX_PHOTOS) errors.photos = `Add up to ${MAX_PHOTOS} photos.`;
  else if (photos.some((f) => !PHOTO_TYPES.includes(f.type))) errors.photos = "Use JPG, PNG, WebP or HEIC photos.";
  else if (photos.some((f) => f.size > MAX_PHOTO)) errors.photos = "Each photo must be under 8 MB.";

  if (get("name").length < 2) errors.name = "Enter your name.";
  if (!isMobile(get("phone"))) errors.phone = "Enter a 10-digit Indian mobile number.";
  if (!isMobile(get("whatsapp"))) errors.whatsapp = "Enter the 10-digit number we should message.";

  const keys = ["kind", "model", ...(kind?.fields.map((f) => f.name) ?? []), "price", "name", "phone", "whatsapp"];
  const fields = Object.fromEntries(keys.map((k) => [k, get(k)]));
  for (const k of keys) if (fields[k].length > 500) errors[k] = "Keep this under 500 characters.";
  return { errors, photos, fields };
}
