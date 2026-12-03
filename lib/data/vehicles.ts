import raw from "@/data/vehicles.json";
import type { Vehicle } from "@/types/vehicle";

const all = raw as unknown as Vehicle[];

export function getPublishedVehicles(): Vehicle[] {
  return all.filter((v) => v.published && v.availability !== "archived");
}

export function getCategoryStats(): Record<string, { count: number; cover?: string }> {
  const stats: Record<string, { count: number; cover?: string }> = {};
  for (const v of getPublishedVehicles()) {
    const s = (stats[v.categoryId] ||= { count: 0 });
    s.count++;
    if (!s.cover && v.images[0]) s.cover = v.images[0].url;
  }
  return stats;
}

export function getFeaturedVehicles(categoryOrder: string[]): Vehicle[] {
  const list = getPublishedVehicles();
  return categoryOrder
    .map((slug) => list.find((v) => v.categoryId === slug && v.featured && v.availability === "available"))
    .filter((v): v is Vehicle => Boolean(v));
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return getPublishedVehicles().find((v) => v.slug === slug);
}

export function getSimilarVehicles(v: Vehicle, limit = 3): Vehicle[] {
  return getPublishedVehicles()
    .filter((x) => x.categoryId === v.categoryId && x.id !== v.id && x.availability === "available")
    .sort((a, b) => Math.abs(a.price - v.price) - Math.abs(b.price - v.price))
    .slice(0, limit);
}
