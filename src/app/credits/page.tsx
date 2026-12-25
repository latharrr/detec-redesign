import type { Metadata } from "next";
import credits from "@/lib/credits.json";

export const metadata: Metadata = { title: "Photo credits" };

export default function Credits() {
  return (
    <div className="wrap credits">
      <h1>Photo credits</h1>
      <p>Product photos come from Wikimedia Commons. Each was cropped or extended to a square and resized. The edited versions carry the same licence as the original.</p>
      <ul>
        {credits.map((c) => (
          <li key={c.url}>
            <a href={c.url}>{c.title}</a>
            <span className="muted">
              {c.author}, <a href={c.licenseUrl}>{c.license}</a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
