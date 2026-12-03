"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import VehicleCard from "./VehicleCard";
import { categories } from "@/config/categories";
import { conditionLabel } from "@/lib/utilities/format";
import type { Vehicle } from "@/types/vehicle";

const PAGE_SIZE = 12;

type Filters = {
  q: string; category: string; condition: string; fuel: string;
  transmission: string; min: string; max: string; sort: string;
};

const DEFAULTS: Filters = {
  q: "", category: "", condition: "", fuel: "", transmission: "", min: "", max: "", sort: "newest",
};

const selectClass =
  "w-full border border-steel bg-graphite px-3 py-3 text-sm text-porcelain outline-none focus:border-red [color-scheme:dark]";

export default function InventoryBrowser({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [f, setF] = useState<Filters>(() => ({
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "",
    condition: sp.get("condition") ?? "",
    fuel: sp.get("fuel") ?? "",
    transmission: sp.get("transmission") ?? "",
    min: sp.get("min") ?? "",
    max: sp.get("max") ?? "",
    sort: sp.get("sort") ?? "newest",
  }));
  const [visible, setVisible] = useState(PAGE_SIZE);

  const set = (k: keyof Filters, v: string) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setVisible(PAGE_SIZE);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      (Object.keys(f) as (keyof Filters)[]).forEach((k) => {
        if (f[k] && f[k] !== DEFAULTS[k]) p.set(k, f[k]);
      });
      const qs = p.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [f, pathname, router]);

  const results = useMemo(() => {
    const words = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const min = f.min ? Number(f.min) * 1e6 : 0;
    const max = f.max ? Number(f.max) * 1e6 : Infinity;

    const list = vehicles.filter((v) => {
      if (f.category && v.categoryId !== f.category) return false;
      if (f.condition && v.condition !== f.condition) return false;
      if (f.fuel && v.fuelType !== f.fuel) return false;
      if (f.transmission && v.transmission !== f.transmission) return false;
      if (v.price < min || v.price > max) return false;
      if (words.length) {
        const hay = `${v.title} ${v.make} ${v.model} ${v.bodyColour ?? ""} ${v.location.city}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (f.sort === "price-asc") return a.price - b.price;
      if (f.sort === "price-desc") return b.price - a.price;
      if (f.sort === "mileage-asc") return (a.mileage ?? Infinity) - (b.mileage ?? Infinity);
      return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
    });
    return list;
  }, [f, vehicles]);

  const active = (Object.keys(f) as (keyof Filters)[]).some((k) => f[k] !== DEFAULTS[k]);

  return (
    <div>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          value={f.q}
          onChange={(e) => set("q", e.target.value)}
          placeholder="Search make, model, colour, city..."
          className="border border-steel bg-graphite px-4 py-3 text-sm text-porcelain outline-none placeholder:text-silver/60 focus:border-red sm:col-span-2"
        />
        <select value={f.category} onChange={(e) => set("category", e.target.value)} className={selectClass}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={f.sort} onChange={(e) => set("sort", e.target.value)} className={selectClass}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="mileage-asc">Mileage: lowest first</option>
        </select>

        <select value={f.condition} onChange={(e) => set("condition", e.target.value)} className={selectClass}>
          <option value="">Any condition</option>
          {Object.entries(conditionLabel).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
        <select value={f.fuel} onChange={(e) => set("fuel", e.target.value)} className={selectClass}>
          <option value="">Any fuel</option>
          {["Petrol", "Diesel", "Hybrid", "Electric"].map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
        <select value={f.transmission} onChange={(e) => set("transmission", e.target.value)} className={selectClass}>
          <option value="">Any transmission</option>
          <option value="Automatic">Automatic</option>
          <option value="Manual">Manual</option>
        </select>
        <div className="flex gap-3">
          <input
            type="number" min="0" inputMode="decimal" value={f.min}
            onChange={(e) => set("min", e.target.value)}
            placeholder="Min ₦M"
            className="w-1/2 border border-steel bg-graphite px-3 py-3 text-sm outline-none placeholder:text-silver/60 focus:border-red"
          />
          <input
            type="number" min="0" inputMode="decimal" value={f.max}
            onChange={(e) => set("max", e.target.value)}
            placeholder="Max ₦M"
            className="w-1/2 border border-steel bg-graphite px-3 py-3 text-sm outline-none placeholder:text-silver/60 focus:border-red"
          />
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between text-sm text-silver">
        <p>{results.length} {results.length === 1 ? "vehicle" : "vehicles"}</p>
        {active && (
          <button
            onClick={() => { setF(DEFAULTS); setVisible(PAGE_SIZE); }}
            className="tracking-widest text-red hover:text-porcelain"
          >
            CLEAR FILTERS
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="border border-steel bg-graphite px-6 py-20 text-center">
          <p className="font-display text-4xl tracking-wide">NO VEHICLES FOUND</p>
          <p className="mt-2 text-sm text-silver">Try widening your price range or clearing a filter.</p>
          <button
            onClick={() => { setF(DEFAULTS); setVisible(PAGE_SIZE); }}
            className="mt-6 bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white"
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, visible).map((v) => (
              <VehicleCard key={v.id} v={v} />
            ))}
          </div>
          {visible < results.length && (
            <div className="mt-12 text-center">
              <button
                onClick={() => setVisible((n) => n + PAGE_SIZE)}
                className="border border-silver/60 px-10 py-3 text-sm font-semibold tracking-widest hover:border-porcelain"
              >
                SHOW MORE ({results.length - visible} REMAINING)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
