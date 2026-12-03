export type VehicleImage = {
  url: string;
  thumbnailUrl?: string;
  alt: string;
  order: number;
  credit?: { author: string; license: string; sourceUrl: string };
};

export type Vehicle = {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  year: number;
  categoryId: string;
  price: number;
  currency: "NGN";
  mileage: number | null;
  transmission: string;
  fuelType: string;
  drivetrain?: string;
  bodyColour?: string;
  interiorColour?: string;
  condition: "brand_new" | "foreign_used" | "nigerian_used";
  location: { city: string; state: string };
  description: string;
  images: VehicleImage[];
  availability: "available" | "reserved" | "sold" | "archived";
  published: boolean;
  featured: boolean;
  createdAt: string;
  documentation?: { customs: string; registration: string };
  inspection?: { inspected: boolean; summary: string };
  isSample?: boolean;
};

