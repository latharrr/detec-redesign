"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ name, photos }: { name: string; photos: { label: string; src: string }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="gallery">
      <div className="tile gallery-main">
        <Image key={active} src={photos[active].src} alt={`${name}, ${photos[active].label.toLowerCase()}`} fill preload={active === 0} quality={85} sizes="(max-width: 860px) 100vw, 720px" />
      </div>
      {photos.length > 1 && (
        <div className="thumbs">
          {photos.map((ph, i) => (
            <button key={ph.src} className="tile" aria-label={`Show ${ph.label.toLowerCase()}`} aria-pressed={i === active} onClick={() => setActive(i)}>
              <Image src={ph.src} alt="" width={120} height={120} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
