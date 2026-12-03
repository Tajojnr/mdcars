import Link from "next/link";
import InventoryTable, { type Row } from "@/components/dashboard/InventoryTable";
import { getPublishedVehicles } from "@/lib/data/vehicles";

export default function AdminInventoryPage() {
  const rows: Row[] = getPublishedVehicles().map((v) => ({
    id: v.id, slug: v.slug, title: v.title, price: v.price, availability: v.availability,
    categoryId: v.categoryId, thumb: v.images[0]?.thumbnailUrl, featured: v.featured,
  }));

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.35em] text-red">MANAGE</p>
          <h1 className="font-display text-5xl tracking-wide">INVENTORY</h1>
        </div>
        <Link href="/admin/inventory/new" className="bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white hover:bg-red/85">
          + ADD VEHICLE
        </Link>
      </div>
      <InventoryTable rows={rows} />
    </div>
  );
}
