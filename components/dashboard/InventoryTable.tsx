"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories } from "@/config/categories";
import { formatNaira } from "@/lib/utilities/format";

export type Row = {
  id: string; slug: string; title: string; price: number; availability: string;
  categoryId: string; thumb?: string; featured: boolean;
};

const statusColour: Record<string, string> = {
  available: "text-porcelain border-steel",
  reserved: "text-silver border-silver/50",
  sold: "text-red border-red/60",
};

export default function InventoryTable({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [toast, setToast] = useState("");
  const [page, setPage] = useState(1);
  const SIZE = 20;

  const filtered = useMemo(
    () => rows.filter((r) => (!status || r.availability === status) && r.title.toLowerCase().includes(q.toLowerCase())),
    [rows, q, status]
  );
  const pages = Math.max(1, Math.ceil(filtered.length / SIZE));
  const shown = filtered.slice((page - 1) * SIZE, page * SIZE);
  const catName = (id: string) => categories.find((c) => c.slug === id)?.name ?? id;

  const demo = (what: string) => {
    setToast(`${what} will work once the live database is connected.`);
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="Search vehicles..."
          className="min-w-[220px] flex-1 border border-steel bg-graphite px-4 py-3 text-sm outline-none placeholder:text-silver/60 focus:border-red"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="border border-steel bg-graphite px-4 py-3 text-sm outline-none focus:border-red [color-scheme:dark]"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      {toast && <p className="mb-4 border border-red/50 bg-red/10 px-4 py-3 text-sm">{toast}</p>}

      <div className="overflow-x-auto border border-steel bg-graphite">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-steel text-[11px] tracking-[0.2em] text-silver">
            <tr>
              <th className="px-4 py-3">VEHICLE</th>
              <th className="px-4 py-3">CATEGORY</th>
              <th className="px-4 py-3">PRICE</th>
              <th className="px-4 py-3">STATUS</th>
              <th className="px-4 py-3 text-right">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel">
            {shown.map((r) => (
              <tr key={r.id} className="hover:bg-steel/20">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={r.thumb} alt="" className="h-10 w-16 object-cover" />
                    <span>{r.title}{r.featured && <span className="ml-2 text-[10px] tracking-widest text-red">FEATURED</span>}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-silver">{catName(r.categoryId)}</td>
                <td className="px-4 py-3">{formatNaira(r.price)}</td>
                <td className="px-4 py-3">
                  <span className={`border px-2 py-1 text-[10px] uppercase tracking-widest ${statusColour[r.availability]}`}>
                    {r.availability}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-xs tracking-widest">
                  <Link href={`/inventory/${r.slug}`} target="_blank" className="mr-4 text-silver hover:text-porcelain">VIEW</Link>
                  <button onClick={() => demo("Editing")} className="mr-4 text-silver hover:text-porcelain">EDIT</button>
                  <button onClick={() => demo("Archiving")} className="text-silver hover:text-red">ARCHIVE</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between text-xs tracking-widest text-silver">
        <span>{filtered.length} VEHICLES</span>
        <div className="flex items-center gap-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-30 hover:text-porcelain">PREV</button>
          <span>{page} / {pages}</span>
          <button disabled={page === pages} onClick={() => setPage(page + 1)} className="disabled:opacity-30 hover:text-porcelain">NEXT</button>
        </div>
      </div>
    </div>
  );
}
