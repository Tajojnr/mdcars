import brands from "@/config/brands.json";

export default function BrandMarquee() {
  const loop = [...brands, ...brands];

  return (
    <section className="marquee overflow-hidden border-y border-steel bg-graphite py-8">
      <p className="mb-6 text-center text-[10px] tracking-[0.4em] text-silver/70">
        EVERY BRAND. EVERY STANDARD.
      </p>
      <div className="animate-marquee flex w-max items-center gap-16 px-8">
        {loop.map((b, i) => (
          <img
            key={`${b.slug}-${i}`}
            src={`/brands/${b.slug}.svg`}
            alt={b.name}
            title={b.name}
            loading="lazy"
            className="h-9 w-auto opacity-50 transition-opacity hover:opacity-100"
            style={{ filter: "brightness(0) invert(1)" }}
          />
        ))}
      </div>
    </section>
  );
}
