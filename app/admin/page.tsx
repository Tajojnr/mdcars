import Link from "next/link";
import { getPublishedVehicles } from "@/lib/data/vehicles";
import { categories } from "@/config/categories";
import { formatNaira } from "@/lib/utilities/format";

export default function AdminOverview() {
  const vs = getPublishedVehicles();
  const count = (a: string) => vs.filter((v) => v.availability === a).length;
  const stockValue = vs.filter((v) => v.availability === "available").reduce((s, v) => s + v.price, 0);
  const recent = [...vs].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)).slice(0, 6);
  const maxCat = Math.max(...categories.map((c) => vs.filter((v) => v.categoryId === c.slug).length), 1);

  const cards = [
    ["Total vehicles", vs.length],
    ["Available", count("available")],
    ["Reserved", count("reserved")],
    ["Sold", count("sold")],
  ] as const;

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.35em] text-red">DASHBOARD</p>
          <h1 className="font-display text-5xl tracking-wide">OVERVIEW</h1>
        </div>
        <Link href="/admin/inventory/new" className="bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white hover:bg-red/85">
          + ADD VEHICLE
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([label, n]) => (
          <div key={label} className="border border-steel bg-graphite p-6">
            <p className="text-[11px] tracking-[0.25em] text-silver">{label.toUpperCase()}</p>
            <p className="mt-2 font-display text-6xl tracking-wide">{n}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 border border-steel bg-graphite p-6">
        <p className="text-[11px] tracking-[0.25em] text-silver">VALUE OF AVAILABLE STOCK</p>
        <p className="mt-2 font-display text-5xl tracking-wide text-red">{formatNaira(stockValue)}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="border border-steel bg-graphite p-6">
          <h2 className="mb-6 font-display text-3xl tracking-wide">VEHICLES BY CATEGORY</h2>
          <div className="space-y-4">
            {categories.map((c) => {
              const n = vs.filter((v) => v.categoryId === c.slug).length;
              return (
                <div key={c.slug}>
                  <div className="mb-1 flex justify-between text-xs text-silver">
                    <span>{c.name}</span>
                    <span>{n}</span>
                  </div>
                  <div className="h-2 bg-steel">
                    <div className="h-2 bg-red" style={{ width: `${(n / maxCat) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border border-steel bg-graphite p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-3xl tracking-wide">RECENT LISTINGS</h2>
            <Link href="/admin/inventory" className="text-xs tracking-widest text-silver hover:text-porcelain">VIEW ALL</Link>
          </div>
          <ul className="divide-y divide-steel">
            {recent.map((v) => (
              <li key={v.id} className="flex items-center gap-4 py-3">
                <img src={v.images[0]?.thumbnailUrl} alt="" className="h-12 w-20 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{v.title}</p>
                  <p className="text-xs text-silver">{formatNaira(v.price)}</p>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-silver">{v.availability}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
