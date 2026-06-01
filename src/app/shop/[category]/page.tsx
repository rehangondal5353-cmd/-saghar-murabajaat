import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShopView from "@/components/shop/ShopView";
import { CATEGORIES, categoryLabel } from "@/lib/utils";

const VALID: string[] = CATEGORIES.map((c) => c.slug);

export function generateMetadata({
  params,
}: {
  params: { category: string };
}): Metadata {
  return { title: categoryLabel(params.category) };
}

export default function CategoryPage({
  params,
  searchParams,
}: {
  params: { category: string };
  searchParams: { search?: string };
}) {
  if (!VALID.includes(params.category)) notFound();
  return (
    <ShopView
      initialCategory={params.category}
      initialSearch={searchParams.search ?? ""}
    />
  );
}
