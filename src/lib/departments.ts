import type { Product } from "./products";

export type DeptId = "cameras" | "electronics" | "computing" | "tools" | "security" | "home" | "bathroom";

/** Facts recorded per unit. Numbers can be filtered by range, text by value. */
export type AttrKey = "mount" | "shutter" | "battery" | "ram" | "storage" | "voltage" | "platform" | "resolution" | "connection" | "finish" | "material" | "seal";

export type Facet = { key: AttrKey; title: string; bands?: { id: string; label: string }[] };

export type Department = {
  id: DeptId;
  name: string;
  tile: string;
  subs: string[];
  facets: Facet[];
  /** What we check on every used unit. */
  checklist: string[];
  /** Ranges Detec also sells that are not listed here one by one. */
  ask: string[];
};

export const DEPARTMENTS: Department[] = [
  {
    id: "cameras", name: "Cameras & Lenses", tile: "fujifilm-x-t5-1",
    subs: ["Mirrorless", "DSLR", "Lens", "Action camera", "Accessory"],
    facets: [
      { key: "mount", title: "Mount" },
      { key: "shutter", title: "Shutter count", bands: [{ id: "0-5000", label: "Under 5,000" }, { id: "5000-15000", label: "5,000 to 15,000" }, { id: "15000-", label: "Above 15,000" }] },
    ],
    checklist: ["Sensor or glass: dust, marks, haze and fungus", "Mount, contacts and lens lock", "Every button, dial and switch", "Shutter at slow and fast speeds", "Autofocus near and far", "Screen, viewfinder and hinge", "Card slot, ports, battery and charger"],
    ask: ["Vintage cameras", "Camera bags and tripods"],
  },
  {
    id: "electronics", name: "Electronics", tile: "apple-airpods-max-1",
    subs: ["Headphones", "Speakers", "Gaming", "Wearables"],
    facets: [{ key: "connection", title: "Connection" }],
    checklist: ["Power on, charging and battery", "Every button, port and switch", "Bluetooth and wireless pairing", "Sound from each speaker and microphone", "Casing, hinges and cushions", "Reset, with the last owner's account removed"],
    ask: ["Routers", "Smart watches", "LED monitors"],
  },
  {
    id: "computing", name: "Laptops & Phones", tile: "macbook-pro-13-m1-1",
    subs: ["Laptop", "Phone", "Tablet"],
    facets: [
      { key: "ram", title: "RAM" },
      { key: "storage", title: "Storage" },
      { key: "battery", title: "Battery health", bands: [{ id: "95-", label: "95% or more" }, { id: "85-95", label: "85% to 94%" }, { id: "0-85", label: "Under 85%" }] },
    ],
    checklist: ["Battery health and charging", "Screen: dead pixels, spots and touch", "Every key, the trackpad and the ports", "Cameras, speakers and microphones", "Wi-Fi, Bluetooth and SIM", "Storage health and memory", "Reset, with account locks removed"],
    ask: ["Desktops and all-in-one PCs", "Printers", "LED monitors", "Motherboards"],
  },
  {
    id: "tools", name: "Tools & Industrial", tile: "dewalt-dcd771-1",
    subs: ["Drills & drivers", "Saws & grinders", "Measuring"],
    facets: [
      { key: "voltage", title: "Voltage" },
      { key: "platform", title: "Battery platform" },
    ],
    checklist: ["Motor under load", "Chuck, blade guard or clamp", "Trigger, speed and direction switches", "Bearings, noise and heat", "Battery, charger and contacts", "Meters: readings against a known source"],
    ask: ["Mechanic tools", "LED searchlights"],
  },
  {
    id: "security", name: "Security", tile: "tapo-tc85-1",
    subs: ["Wi-Fi cameras", "Network cameras"],
    facets: [
      { key: "resolution", title: "Resolution" },
      { key: "connection", title: "Connection" },
    ],
    checklist: ["Live picture by day and in the dark", "Network link and power", "Pan, tilt and zoom where fitted", "Housing, seals and mounting plate", "Factory reset, with old accounts removed"],
    ask: ["Door frame metal detectors", "Hand held metal detectors", "LED searchlights"],
  },
  {
    id: "home", name: "Home & Kitchen", tile: "bialetti-moka-express-1",
    subs: ["Coffee & kettles", "Cooking", "Cleaning"],
    facets: [
      { key: "seal", title: "Box" },
      { key: "material", title: "Material" },
    ],
    checklist: ["Seals and box", "Parts against the maker's list", "Power on and heating", "Surfaces that touch food", "Cable, plug and switches"],
    ask: ["Bosch and Siemens appliances", "Air coolers"],
  },
  {
    id: "bathroom", name: "Bathroom & Sanitary", tile: "round-countertop-basin-1",
    subs: ["Taps & mixers", "Showers", "Basins", "Toilet fittings"],
    facets: [
      { key: "finish", title: "Finish" },
      { key: "material", title: "Material" },
      { key: "seal", title: "Box" },
    ],
    checklist: ["Finish under bright light", "Threads and inlets", "Cartridge or lever movement", "Chips and hairline cracks", "Parts against the fitting guide"],
    ask: ["TOTO, Kohler, Roca and Jaquar", "CERA, Hindware and Parryware", "Queo, American Standard and Somany"],
  },
];

export const deptById = (id: string | null) => DEPARTMENTS.find((d) => d.id === id);
export const deptOf = (p: Product) => deptById(p.dept)!;

const LABELS: Record<AttrKey, string> = {
  mount: "Mount", shutter: "Shutter count", battery: "Battery health", ram: "RAM", storage: "Storage", voltage: "Voltage", platform: "Battery platform",
  resolution: "Resolution", connection: "Connection", finish: "Finish", material: "Material", seal: "Box",
};

export const attrText = (key: AttrKey, v: string | number) =>
  key === "shutter" ? (v === 0 ? "Unused" : `${v.toLocaleString("en-IN")} shots`) : key === "battery" ? `${v}%` : String(v);

export const attrs = (p: Product) => (Object.entries(p.attrs) as [AttrKey, string | number][]).map(([key, v]) => ({ key, label: LABELS[key], value: attrText(key, v) }));

/** The one fact on a product card, chosen by department. */
export function proof(p: Product): string {
  const a = p.attrs;
  if (p.proof) return p.proof;
  if (a.shutter !== undefined) return a.shutter === 0 ? "Shutter unused" : attrText("shutter", a.shutter);
  if (p.dept === "computing") return [a.battery !== undefined && `Battery ${a.battery}%`, [a.ram, a.storage].filter(Boolean).join(" / ")].filter(Boolean).join(", ");
  return String(a.resolution ?? a.platform ?? a.voltage ?? (p.grade === "Open Box" ? undefined : a.seal) ?? a.mount ?? a.connection ?? a.finish ?? a.material ?? p.sub);
}

/** Brands in a department, most listed first. */
export const brandsOf = (dept: DeptId, products: Product[]) => {
  const brands = products.filter((p) => p.dept === dept && p.brand !== "Unbranded").map((p) => p.brand);
  const count = (b: string) => brands.filter((o) => o === b).length;
  return [...new Set(brands)].sort((a, b) => count(b) - count(a) || a.localeCompare(b));
};
