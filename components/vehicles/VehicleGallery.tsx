"use client";

import { useState } from "react";
import type { VehicleImage } from "@/types/vehicle";

export default function VehicleGallery({ images }: { images: VehicleImage[] }) {
  const [i, setI] = useState(0);
  const img = images[i];
  if (!img) return null;

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden border border-steel bg-graphite">
        <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setI((i - 1 + images.length) % images.length)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-obsidian/70 px-3 py-2 text-xl hover:bg-red"
            >
              ‹
            </button>
            <button
              onClick={() => setI((i + 1) % images.length)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-obsidian/70 px-3 py-2 text-xl hover:bg-red"
            >
              ›
            </button>
            <span className="absolute bottom-3 right-3 bg-obsidian/70 px-3 py-1 text-xs tracking-widest">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((m, idx) => (
            <button
              key={m.url}
              onClick={() => setI(idx)}
              className={`aspect-[16/10] overflow-hidden border ${idx === i ? "border-red" : "border-steel opacity-60 hover:opacity-100"}`}
            >
              <img src={m.thumbnailUrl || m.url} alt={m.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {img.credit && (
        <p className="mt-3 text-[11px] text-silver/70">
          Photo: {img.credit.author} ·{" "}
          <a href={img.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-porcelain">
            {img.credit.license}
          </a>
        </p>
      )}
    </div>
  );
}
