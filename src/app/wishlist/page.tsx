import type { Metadata } from "next";
import { Wishlist } from "@/components/Shelf";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <div className="wrap shop">
      <h1>Wishlist</h1>
      <Wishlist />
    </div>
  );
}
