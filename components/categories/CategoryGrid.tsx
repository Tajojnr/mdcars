import Link from "next/link";
import { categories } from "@/config/categories";
import { getCategoryStats } from "@/lib/data/vehicles";

export default function CategoryGrid() {
  const stats = getCategoryStats();

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-12 flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.35em] text-red">BROWSE</p>
          <h2 className="font-display text-5xl tracking-wide sm:text-6xl">SHOP BY CATEGORY</h2>
        </div>
        <Link href="/inventory" className="hidden text-sm tracking-widest text-silver hover:text-porcelain sm:block">
          VIEW ALL
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {categories.map((c) => {
          const s = stats[c.slug];
          return (
            <Link
              key={c.slug}
              href={`/inventory?category=${c.slug}`}
              className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden border border-steel bg-graphite p-4 transition-colors hover:border-red"
            >
              {s?.cover && (
                <img
                  src={s.cover}
                  alt={c.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/50 to-transparent" />
              <span className="absolute right-3 top-2 font-display text-6xl text-porcelain/20">
                {String(c.id).padStart(2, "0")}
              </span>
              <div className="relative">
                <h3 className="font-display text-2xl leading-tight tracking-wide">{c.name}</h3>
                <p className="mt-1 text-xs text-silver">
                  {s?.count ?? 0} vehicles
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
