import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/inventory", label: "Inventory" },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-obsidian/95 via-obsidian/70 to-transparent backdrop-blur-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-display text-3xl tracking-wide">
          MD <span className="text-red">CARS</span>
        </Link>
        <ul className="flex items-center gap-8">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-xs tracking-[0.25em] text-silver transition-colors hover:text-porcelain">
                {l.label.toUpperCase()}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
