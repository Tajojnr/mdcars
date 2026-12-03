import { Suspense } from "react";
import InventoryBrowser from "@/components/vehicles/InventoryBrowser";
import { getPublishedVehicles } from "@/lib/data/vehicles";

export const metadata = { title: "Inventory | MD CARS" };

function Skeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-80 animate-pulse border border-steel bg-graphite" />
      ))}
    </div>
  );
}

export default function InventoryPage() {
  const vehicles = getPublishedVehicles().map((v) => ({
    ...v,
    description: "",
    images: v.images.slice(0, 1),
  }));

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-32">
      <p className="text-xs tracking-[0.35em] text-red">THE COLLECTION</p>
      <h1 className="mb-10 font-display text-6xl tracking-wide sm:text-7xl">INVENTORY</h1>
      <Suspense fallback={<Skeleton />}>
        <InventoryBrowser vehicles={vehicles} />
      </Suspense>
    </main>
  );
}
