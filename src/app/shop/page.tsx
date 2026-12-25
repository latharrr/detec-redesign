import type { Metadata } from "next";
import { ShopView } from "./ShopView";

export const metadata: Metadata = {
  title: "Shop used and open-box",
  description: "Used and open-box cameras, electronics, laptops, phones, tools, security, kitchen and bathroom products, by brand, condition and price.",
};

// Reading searchParams renders the page per request, so a shared filter link arrives already filtered.
export default async function Shop({ searchParams }: PageProps<"/shop">) {
  await searchParams;
  return <ShopView />;
}
