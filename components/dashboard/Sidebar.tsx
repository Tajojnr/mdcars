"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/inventory/new", label: "Add vehicle" },
];

const soon = ["Categories", "Auctions", "Customers", "Leads", "AI conversations", "Analytics", "Media library", "Staff", "Settings"];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-steel bg-graphite lg:h-full lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-6 py-5 lg:block">
        <Link href="/admin" className="font-display text-3xl tracking-wide">
          MD <span className="text-red">CARS</span>
        </Link>
        <Link href="/" className="text-[10px] tracking-[0.25em] text-silver hover:text-porcelain lg:mt-1 lg:block">
          VIEW WEBSITE
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-6">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={`whitespace-nowrap px-4 py-3 text-xs tracking-[0.2em] transition-colors ${
              pathname === it.href ? "bg-red text-white" : "text-silver hover:bg-steel/50 hover:text-porcelain"
            }`}
          >
            {it.label.toUpperCase()}
          </Link>
        ))}
        <p className="hidden px-4 pb-1 pt-5 text-[10px] tracking-[0.3em] text-silver/50 lg:block">COMING NEXT</p>
        {soon.map((s) => (
          <span key={s} className="hidden px-4 py-2 text-xs tracking-[0.2em] text-silver/40 lg:block">
            {s.toUpperCase()}
          </span>
        ))}
      </nav>
    </aside>
  );
}
