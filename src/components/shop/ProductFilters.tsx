"use client";

import { CATEGORIES, cn, formatPrice } from "@/lib/utils";

export type Filters = {
  category: string; // "all" | slug
  weights: string[]; // e.g. ["500g"]
  maxPrice: number;
  sort: "newest" | "price-asc" | "price-desc" | "popular";
};

export const DEFAULT_FILTERS: Filters = {
  category: "all",
  weights: [],
  maxPrice: 5000,
  sort: "newest",
};

const WEIGHTS = ["500g", "1000g"];

export default function ProductFilters({
  filters,
  counts,
  onChange,
  onClear,
}: {
  filters: Filters;
  counts: Record<string, number>;
  onChange: (next: Filters) => void;
  onClear: () => void;
}) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  const toggleWeight = (w: string) => {
    set({
      weights: filters.weights.includes(w)
        ? filters.weights.filter((x) => x !== w)
        : [...filters.weights, w],
    });
  };

  return (
    <aside className="w-full lg:w-60 lg:shrink-0">
      <div className="rounded-2xl border border-line bg-white p-5">
        <h3 className="font-serif text-lg font-semibold text-ink">
          Filter Products
        </h3>

        {/* Category */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Category
          </p>
          <div className="mt-3 space-y-1.5">
            {[{ slug: "all", label: "All Products" }, ...CATEGORIES].map(
              (c) => (
                <label
                  key={c.slug}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-cream"
                >
                  <span className="flex items-center gap-2 text-ink">
                    <input
                      type="radio"
                      name="category"
                      checked={filters.category === c.slug}
                      onChange={() => set({ category: c.slug })}
                      className="h-4 w-4 accent-forest"
                    />
                    {c.label}
                  </span>
                  {c.slug !== "all" && (
                    <span className="text-xs text-muted">
                      ({counts[c.slug] ?? 0})
                    </span>
                  )}
                </label>
              )
            )}
          </div>
        </div>

        {/* Weight */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Weight
          </p>
          <div className="mt-3 space-y-1.5">
            {WEIGHTS.map((w) => (
              <label
                key={w}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink hover:bg-cream"
              >
                <input
                  type="checkbox"
                  checked={filters.weights.includes(w)}
                  onChange={() => toggleWeight(w)}
                  className="h-4 w-4 rounded accent-forest"
                />
                {w}
              </label>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Max Price
          </p>
          <input
            type="range"
            min={0}
            max={5000}
            step={100}
            value={filters.maxPrice}
            onChange={(e) => set({ maxPrice: Number(e.target.value) })}
            className="mt-3 w-full accent-forest"
          />
          <div className="mt-1 flex justify-between text-xs text-muted">
            <span>{formatPrice(0)}</span>
            <span className="font-medium text-forest">
              {formatPrice(filters.maxPrice)}
            </span>
          </div>
        </div>

        {/* Sort */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Sort By
          </p>
          <select
            value={filters.sort}
            onChange={(e) =>
              set({ sort: e.target.value as Filters["sort"] })
            }
            className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onClear}
          className={cn(
            "mt-6 w-full rounded-lg border border-line py-2 text-sm font-medium text-muted transition-colors hover:border-forest hover:text-forest"
          )}
        >
          Clear All Filters
        </button>
      </div>
    </aside>
  );
}
