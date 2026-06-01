"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/shop/ProductCard";
import type { Product } from "@/lib/types";

export default function RelatedProducts({
  category,
  excludeSlug,
}: {
  category: string;
  excludeSlug: string;
}) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`/api/products?category=${encodeURIComponent(category)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (!active) return;
        const list = ((d.products as Product[]) ?? [])
          .filter((p) => p.slug !== excludeSlug)
          .slice(0, 4);
        setProducts(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category, excludeSlug]);

  if (products.length === 0) return null;

  return (
    <section className="bg-cream">
      <div className="container-px mx-auto max-w-7xl py-14">
        <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
          You May Also Like
        </h2>
        <div className="no-scrollbar mt-8 flex gap-5 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} className="w-64 shrink-0 sm:w-auto">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
