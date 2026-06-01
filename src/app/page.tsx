import HeroSection from "@/components/home/HeroSection";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import BenefitsSection from "@/components/home/BenefitsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import { getFeaturedProducts } from "@/lib/queries";

// Revalidate the homepage at most once a minute (ISR) — fast static delivery
// with fresh-enough product data.
export const revalidate = 60;

export default async function Home() {
  const featured = await getFeaturedProducts();

  return (
    <>
      <HeroSection />
      <CategoryGrid />
      <FeaturedProducts products={featured} />
      <BenefitsSection />
      <TestimonialsSection />
    </>
  );
}
