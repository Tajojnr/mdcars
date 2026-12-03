import Link from "next/link";
import VehicleCard from "@/components/vehicles/VehicleCard";
import { getFeaturedVehicles } from "@/lib/data/vehicles";

const order = [
  "luxury-executive", "supercars-exotics", "suvs-crossovers", "sports-performance",
  "off-road-4x4", "electric-hybrid", "sedans", "pickup-trucks",
];

export default function FeaturedInventory() {
  const vehicles = getFeaturedVehicles(order);

  return (
    <section className="border-t border-steel bg-obsidian">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <p className="text-xs tracking-[0.35em] text-red">HAND-PICKED</p>
            <h2 className="font-display text-5xl tracking-wide sm:text-6xl">FEATURED INVENTORY</h2>
          </div>
          <Link href="/inventory" className="hidden text-sm tracking-widest text-silver hover:text-porcelain sm:block">
            VIEW ALL
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} v={v} />
          ))}
        </div>
      </div>
    </section>
  );
}
