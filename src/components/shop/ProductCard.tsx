"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import WeightSelector from "@/components/shop/WeightSelector";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import {
  categoryLabel,
  cn,
  effectivePrice,
  formatPrice,
  getStockStatus,
} from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const variants = useMemo(() => product.variants ?? [], [product.variants]);
  const [selectedId, setSelectedId] = useState(
    variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id ?? ""
  );
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const selected = useMemo(
    () => variants.find((v) => v.id === selectedId) ?? variants[0],
    [variants, selectedId]
  );

  const stock = getStockStatus(selected?.stock ?? 0);
  const unit = selected ? effectivePrice(selected) : 0;
  const hasSale =
    selected?.salePrice != null && selected.salePrice < selected.price;

  const handleAdd = () => {
    if (!selected || !stock.inStock) return;
    setAdding(true);
    addItem({
      productId: product.id,
      variantId: selected.id,
      slug: product.slug,
      name: product.name,
      weight: selected.weight,
      price: unit,
      image: product.images?.[0] ?? null,
      quantity: 1,
      maxStock: selected.stock,
    });
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-shadow duration-200 hover:shadow-soft-lg">
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-cream"
      >
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-6xl">
            🍯
          </div>
        )}
        <div className="absolute left-3 top-3">
          <Badge tone="green">{categoryLabel(product.category)}</Badge>
        </div>
        {product.featured && (
          <div className="absolute right-3 top-3">
            <Badge tone="amber">Best Seller</Badge>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-serif text-base font-semibold text-ink hover:text-forest">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted">
          {product.description}
        </p>

        {/* Weight pills */}
        {variants.length > 0 && (
          <div className="mt-3">
            <WeightSelector
              variants={variants}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        )}

        {/* Price + stock */}
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-amber">
                {formatPrice(unit)}
              </span>
              {hasSale && (
                <span className="text-sm text-muted line-through">
                  {formatPrice(selected!.price)}
                </span>
              )}
            </div>
          </div>
          <span
            className={cn("flex items-center gap-1 text-xs", stock.color)}
          >
            <span className={cn("h-2 w-2 rounded-full", stock.dotColor)} />
            {stock.label}
          </span>
        </div>

        {/* Add to cart */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!stock.inStock || adding}
          className={cn(
            "mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors duration-200",
            stock.inStock
              ? "bg-forest text-white hover:bg-forest-dark"
              : "cursor-not-allowed bg-line text-muted"
          )}
        >
          {adding ? (
            <Spinner size={16} />
          ) : added ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : stock.inStock ? (
            <>
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </>
          ) : (
            "Out of Stock"
          )}
        </button>
      </div>
    </div>
  );
}
