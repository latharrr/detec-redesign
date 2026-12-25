import Image from "next/image";
import Link from "next/link";
import { proof } from "@/lib/departments";
import { fullName, headingName, photo, type Product } from "@/lib/products";
import { inr } from "@/lib/store";
import { WishButton } from "./WishButton";

export function ProductCard({ p, eager }: { p: Product; eager?: boolean }) {
  return (
    <div className="card" data-sold={!p.inStock || undefined}>
      <Link href={`/product/${p.slug}`}>
        <div className="tile card-img">
          <Image src={photo(p)} alt="" fill sizes="(max-width: 720px) 50vw, (max-width: 1100px) 33vw, 260px" loading={eager ? "eager" : "lazy"} />
          <span className="tag">{p.inStock ? p.id : "Sold"}</span>
        </div>
        <h3>{headingName(p)}</h3>
        {p.kit && <p className="card-kit">{p.kit}</p>}
        <p className="card-meta">
          <span className="grade">{p.grade}</span>
          <span>{proof(p)}</span>
        </p>
        {p.inStock && <p className="price">{inr(p.price)}</p>}
      </Link>
      <WishButton slug={p.slug} name={fullName(p)} />
    </div>
  );
}
