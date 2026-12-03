import HeroSequence from "@/components/cinematic/HeroSequence";
import BrandMarquee from "@/components/shared/BrandMarquee";
import CategoryGrid from "@/components/categories/CategoryGrid";
import FeaturedInventory from "@/components/vehicles/FeaturedInventory";

export default function Home() {
  return (
    <main>
      <HeroSequence />
      <BrandMarquee />
      <CategoryGrid />
      <FeaturedInventory />
    </main>
  );
}
