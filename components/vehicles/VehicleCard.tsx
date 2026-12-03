import Link from "next/link";
import type { Vehicle } from "@/types/vehicle";
import { formatNaira, formatMileage, conditionLabel } from "@/lib/utilities/format";

export default function VehicleCard({ v }: { v: Vehicle }) {
  const img = v.images[0];
  const statusStyle =
    v.availability === "available"
      ? "bg-obsidian/80 text-porcelain"
      : v.availability === "reserved"
      ? "bg-silver text-obsidian"
      : "bg-red text-white";

  return (
    <Link
      href={`/inventory/${v.slug}`}
      className="group block overflow-hidden border border-steel bg-graphite transition-colors hover:border-red"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-obsidian">
        {img && (
          <img
            src={img.thumbnailUrl || img.url}
            alt={img.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <span className={`absolute left-3 top-3 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${statusStyle}`}>
          {v.availability}
        </span>
      </div>
      <div className="p-5">
        <p className="text-[11px] tracking-[0.25em] text-silver">{conditionLabel[v.condition]}</p>
        <h3 className="mt-1 font-display text-2xl tracking-wide">{v.title}</h3>
        <p className="mt-2 font-display text-3xl tracking-wide text-red">{formatNaira(v.price)}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-steel pt-4 text-xs text-silver">
          <span>{formatMileage(v.mileage)}</span>
          <span>{v.transmission}</span>
          <span>{v.fuelType}</span>
          <span>{v.location.city}</span>
        </div>
      </div>
    </Link>
  );
}
