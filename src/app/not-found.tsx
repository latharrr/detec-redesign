import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap empty not-found">
      <h1>This page is not here</h1>
      <p>The item may have sold, or the link may be old.</p>
      <Link className="btn btn-primary" href="/shop">
        Shop all
      </Link>
    </div>
  );
}
