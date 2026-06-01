import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Product } from "@/lib/types";

/** Serialize Prisma Date fields so the object is safe to pass to client components. */
function serialize<T extends { createdAt: Date; updatedAt: Date }>(
  p: T
): Omit<T, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string } {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

/**
 * Featured products for the homepage. Returns [] on any DB error so the page
 * still renders (graceful degradation).
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: { active: true, featured: true },
      include: { variants: { orderBy: { price: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return products.map(serialize) as Product[];
  } catch {
    return [];
  }
}

/** Average rating + total approved review count for a product. */
export async function getReviewSummary(
  productId: string
): Promise<{ average: number; count: number }> {
  try {
    const agg = await prisma.review.aggregate({
      where: { productId, approved: true },
      _avg: { rating: true },
      _count: true,
    });
    return { average: agg._avg.rating ?? 0, count: agg._count ?? 0 };
  } catch {
    return { average: 0, count: 0 };
  }
}

/**
 * Single active product by slug. Wrapped in React `cache()` so calling it in
 * both `generateMetadata` and the page only hits the DB once per request.
 */
export const getProductBySlug = cache(
  async (slug: string): Promise<Product | null> => {
    try {
      const product = await prisma.product.findFirst({
        where: { slug, active: true },
        include: { variants: { orderBy: { price: "asc" } } },
      });
      return product ? (serialize(product) as Product) : null;
    } catch {
      return null;
    }
  }
);
