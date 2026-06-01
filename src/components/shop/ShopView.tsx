"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, Search as SearchIcon } from "lucide-react";
import ProductGrid from "@/components/shop/ProductGrid";
import ProductFilters, {
  DEFAULT_FILTERS,
  type Filters,
} from "@/components/shop/ProductFilters";
import Badge from "@/components/ui/Badge";
import { CATEGORIES, categoryLabel, effectivePrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

const PAGE_SIZE = 12;

function minPrice(p: Product): number {
  if (!p.variants?.length) return 0;
  return Math.min(...p.variants.map((v) => effectivePrice(v)));
}

export default function ShopView({
  initialCategory = "all",
  initialSearch = "",
  title = "Our Shop",
}: {
  initialCategory?: string;
  initialSearch?: string;
  title?: string;
}) {
  const [all, setAll] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [filters, setFilters] = useState<Filters>({
    ...DEFAULT_FILTERS,
    category: initialCategory,
  });
  const [page, setPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => active && setAll(d.products ?? []))
      .catch(() => active && setError(true));
    return () => {
      active = false;
    };
  }, []);

  // Keep filters in sync when navigating between category routes
  useEffect(() => {
    setFilters((f) => ({ ...f, category: initialCategory }));
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const cat of CATEGORIES) c[cat.slug] = 0;
    (all ?? []).forEach((p) => {
      c[p.category] = (c[p.category] ?? 0) + 1;
    });
    return c;
  }, [all]);

  const filtered = useMemo(() => {
    let list = [...(all ?? [])];
    const q = search.trim().toLowerCase();

    if (filters.category !== "all")
      list = list.filter((p) => p.category === filters.category);
    if (q)
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    if (filters.weights.length)
      list = list.filter((p) =>
        p.variants?.some((v) => filters.weights.includes(v.weight))
      );
    list = list.filter((p) => minPrice(p) <= filters.maxPrice);

    switch (filters.sort) {
      case "price-asc":
        list.sort((a, b) => minPrice(a) - minPrice(b));
        break;
      case "price-desc":
        list.sort((a, b) => minPrice(b) - minPrice(a));
        break;
      case "popular":
        list.sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );
        break;
      default:
        // newest — API already returns featured first then createdAt desc
        break;
    }
    return list;
  }, [all, search, filters]);

  useEffect(() => {
    setPage(1);
  }, [search, filters.category, filters.weights, filters.maxPrice, filters.sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (current - 1) * PAGE_SIZE,
    current * PAGE_SIZE
  );

  const clear = () => {
    setFilters({ ...DEFAULT_FILTERS });
    setSearch("");
  };

  const loading = all === null && !error;

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-7xl py-10">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-bold text-ink">
              {filters.category === "all"
                ? title
                : categoryLabel(filters.category)}
            </h1>
            <Badge tone="green">{filtered.length} products</Badge>
          </div>

          <div className="relative w-full sm:w-72">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm outline-none focus:border-forest"
            />
          </div>
        </div>

        {/* Mobile filter toggle */}
        <button
          type="button"
          onClick={() => setShowMobileFilters((s) => !s)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-medium text-ink lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>

        <div className="mt-6 flex flex-col gap-8 lg:flex-row">
          <div
            className={`${showMobileFilters ? "block" : "hidden"} lg:block`}
          >
            <ProductFilters
              filters={filters}
              counts={counts}
              onChange={setFilters}
              onClear={clear}
            />
          </div>

          <div className="min-w-0 flex-1">
            <ProductGrid
              products={pageItems}
              loading={loading}
              emptyTitle={error ? "Couldn't load products" : "No products found"}
              emptyDescription={
                error
                  ? "Please check your database connection and try again."
                  : "Try adjusting your filters or search terms."
              }
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const n = i + 1;
                  const active = n === current;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setPage(n);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? "bg-forest text-white"
                          : "border border-line text-ink hover:border-forest"
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
