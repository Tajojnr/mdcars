export type Category = {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  coverImage?: string;
};

export const categories: Category[] = [
  { id: 1, name: "SUVs & Crossovers", slug: "suvs-crossovers", tagline: "Space, command, comfort" },
  { id: 2, name: "Sedans", slug: "sedans", tagline: "Refined everyday driving" },
  { id: 3, name: "Luxury & Executive", slug: "luxury-executive", tagline: "Arrive in distinction" },
  { id: 4, name: "Sports & Performance", slug: "sports-performance", tagline: "Built to thrill" },
  { id: 5, name: "Pickup Trucks", slug: "pickup-trucks", tagline: "Power that works" },
  { id: 6, name: "Buses & Vans", slug: "buses-vans", tagline: "Move more people" },
  { id: 7, name: "Hatchbacks", slug: "hatchbacks", tagline: "Compact and agile" },
  { id: 8, name: "Supercars & Exotics", slug: "supercars-exotics", tagline: "The extraordinary" },
  { id: 9, name: "Electric & Hybrid", slug: "electric-hybrid", tagline: "The quiet future" },
  { id: 10, name: "Off-road & 4x4", slug: "off-road-4x4", tagline: "Beyond the tarmac" },
];
