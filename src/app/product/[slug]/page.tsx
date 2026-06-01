import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/shop/ProductDetail";
import ProductReviews from "@/components/shop/ProductReviews";
import RelatedProducts from "@/components/shop/RelatedProducts";
import { getProductBySlug, getReviewSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images?.length ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const reviewSummary = await getReviewSummary(product.id);

  return (
    <>
      <ProductDetail product={product} reviewSummary={reviewSummary} />
      <ProductReviews productId={product.id} />
      <RelatedProducts category={product.category} excludeSlug={product.slug} />
    </>
  );
}
