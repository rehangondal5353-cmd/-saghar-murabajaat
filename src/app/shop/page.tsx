import type { Metadata } from "next";
import ShopView from "@/components/shop/ShopView";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse all of Saghar Murabajaat's traditional herbal preserves — Muraba, Gulqand, Achar and Sharbat.",
};

export default function ShopPage({
  searchParams,
}: {
  searchParams: { search?: string };
}) {
  return <ShopView initialSearch={searchParams.search ?? ""} />;
}
