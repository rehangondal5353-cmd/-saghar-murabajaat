import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import Reveal, { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import type { Product } from "@/lib/types";

/**
 * Server component — products are fetched on the server (see app/page.tsx) and
 * passed in, so the featured grid is in the initial HTML (fast LCP, no client
 * fetch or skeleton flash).
 */
export default function FeaturedProducts({
  products,
}: {
  products: Product[];
}) {
  return (
    <section className="section bg-cream">
      <div className="container-px mx-auto max-w-7xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            Featured Collection
          </h2>
          <p className="mt-3 text-muted">
            Our most loved products, trusted by thousands
          </p>
        </Reveal>

        {products.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No featured products yet"
              description="Mark products as “Featured” in the admin panel to show them here."
            />
          </div>
        ) : (
          <RevealGroup className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <RevealItem key={p.id}>
                <ProductCard product={p} />
              </RevealItem>
            ))}
          </RevealGroup>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl border border-forest px-6 py-3 text-sm font-medium text-forest transition-all duration-200 hover:bg-forest hover:text-white active:scale-[0.97]"
          >
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
