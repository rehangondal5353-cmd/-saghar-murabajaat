"use client";

import { cn } from "@/lib/utils";
import type { Variant } from "@/lib/types";

export default function WeightSelector({
  variants,
  selectedId,
  onSelect,
  size = "sm",
  showPrice = false,
}: {
  variants: Variant[];
  selectedId: string;
  onSelect: (variantId: string) => void;
  size?: "sm" | "md";
  showPrice?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((v) => {
        const selected = v.id === selectedId;
        const out = v.stock <= 0;
        return (
          <button
            key={v.id}
            type="button"
            disabled={out}
            onClick={() => onSelect(v.id)}
            className={cn(
              "rounded-lg border font-medium transition-colors duration-200",
              size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm",
              selected
                ? "border-forest bg-forest text-white"
                : "border-line bg-white text-ink hover:border-forest",
              out && "cursor-not-allowed opacity-40"
            )}
          >
            {v.weight}
            {showPrice && (
              <span className="ml-1.5 opacity-90">
                — PKR{" "}
                {Math.round(
                  v.salePrice != null && v.salePrice < v.price
                    ? v.salePrice
                    : v.price
                ).toLocaleString("en-PK")}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
