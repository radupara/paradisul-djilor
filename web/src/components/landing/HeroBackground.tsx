"use client";

import { useEffect, useState } from "react";

const GALLERY_SIZE = 14; // dj-1.webp ... dj-14.webp
const COLUMNS = 8;
const ROWS = 4;

/** Mozaic aleator de imagini cu DJ, portat din HeroBackgroundComponent (Angular). */
export function HeroBackground() {
  // Se generează după mount ca să nu difere randarea server/client.
  const [tiles, setTiles] = useState<string[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: COLUMNS * ROWS }, () => {
      const index = 1 + Math.floor(Math.random() * GALLERY_SIZE);
      return `/images/hero/dj-${index}.webp`;
    });
    setTiles(generated);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="grid h-full w-full opacity-25"
        style={{
          gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {tiles.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-surface/70 via-surface/40 to-surface" />
    </div>
  );
}
