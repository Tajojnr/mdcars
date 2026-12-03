import Link from "next/link";
import { notFound } from "next/navigation";
import VehicleGallery from "@/components/vehicles/VehicleGallery";
import VehicleCard from "@/components/vehicles/VehicleCard";
import { getPublishedVehicles, getVehicleBySlug, getSimilarVehicles } from "@/lib/data/vehicles";
import { categories } from "@/config/categories";
import { formatNaira, formatMileage, conditionLabel } from "@/lib/utilities/format";

export function generateStaticParams() {
  return getPublishedVehicles().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) return { title: "Vehicle not found | MD CARS" };
  return {
    title: `${v.title} | MD CARS`,
    description: v.description.slice(0, 155),
    openGraph: { images: v.images[0] ? [v.images[0].url] : [] },
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) notFound();

  const category = categories.find((c) => c.slug === v.categoryId);
  const similar = getSimilarVehicles(v);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const message = `Hello MD CARS, I'm interested in the ${v.title} (${formatNaira(v.price)}). Is it still available?`;
  const waHref = `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;

  const specs: [string, string][] = [
    ["Make", v.make],
    ["Model", v.model],
    ["Year", String(v.year)],
    ["Condition", conditionLabel[v.condition]],
    ["Mileage", formatMileage(v.mileage)],
    ["Transmission", v.transmission],
    ["Fuel type", v.fuelType],
    ["Drivetrain", v.drivetrain ?? "N/A"],
    ["Body colour", v.bodyColour ?? "N/A"],
    ["Interior", v.interiorColour ?? "N/A"],
    ["Location", `${v.location.city}, ${v.location.state}`],
  ];

  const unavailable = v.availability !== "available";

  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-28">
      <nav className="mb-6 text-xs tracking-widest text-silver">
        <Link href="/inventory" className="hover:text-porcelain">INVENTORY</Link>
        {category && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/inventory?category=${category.slug}`} className="hover:text-porcelain">
              {category.name.toUpperCase()}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <VehicleGallery images={v.images} />
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs tracking-[0.3em] text-red">{conditionLabel[v.condition].toUpperCase()}</p>
          <h1 className="mt-2 font-display text-5xl leading-none tracking-wide sm:text-6xl">{v.title}</h1>
          <p className="mt-5 font-display text-5xl tracking-wide text-red">{formatNaira(v.price)}</p>

          <div className="mt-5 inline-block border border-steel px-4 py-2 text-xs font-semibold uppercase tracking-widest">
            {v.availability === "available" ? "Available" : v.availability === "reserved" ? "Reserved" : "Sold"}
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-red px-8 py-4 text-center text-sm font-semibold tracking-widest text-white hover:bg-red/85"
            >
              {unavailable ? "ASK ABOUT SIMILAR CARS" : "INQUIRE ON WHATSAPP"}
            </a>
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello MD CARS, I'd like to book an inspection for the ${v.title}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-silver/60 px-8 py-4 text-center text-sm font-semibold tracking-widest hover:border-porcelain"
            >
              BOOK AN INSPECTION
            </a>
          </div>

          {v.inspection?.inspected && (
            <p className="mt-6 text-sm text-silver">
              <span className="text-porcelain">Inspection:</span> {v.inspection.summary}
            </p>
          )}
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-5 font-display text-3xl tracking-wide">SPECIFICATIONS</h2>
          <dl className="border border-steel">
            {specs.map(([k, val]) => (
              <div key={k} className="flex justify-between border-b border-steel px-5 py-3 text-sm last:border-b-0">
                <dt className="text-silver">{k}</dt>
                <dd className="text-right">{val}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="mb-5 font-display text-3xl tracking-wide">ABOUT THIS VEHICLE</h2>
          <p className="leading-relaxed text-silver">{v.description}</p>
          {v.documentation && (
            <div className="mt-8">
              <h3 className="mb-3 font-display text-2xl tracking-wide">DOCUMENTATION</h3>
              <ul className="space-y-2 text-sm text-silver">
                <li>Customs: <span className="text-porcelain">{v.documentation.customs}</span></li>
                <li>Registration: <span className="text-porcelain">{v.documentation.registration}</span></li>
              </ul>
            </div>
          )}
        </section>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 font-display text-4xl tracking-wide">SIMILAR VEHICLES</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <VehicleCard key={s.id} v={s} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
