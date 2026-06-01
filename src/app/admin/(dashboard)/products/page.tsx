"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Edit, Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { categoryLabel, formatPrice, effectivePrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    fetch("/api/products?all=true")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setProducts(d.products ?? []))
      .catch(() => setProducts([]));
  };

  useEffect(load, []);

  const patch = async (p: Product, body: Record<string, boolean>) => {
    setBusy(p.id);
    const res = await fetch(`/api/products/${p.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(null);
    if (res.ok) load();
  };

  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setBusy(p.id);
    const res = await fetch(`/api/products/${p.slug}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {products?.length ?? 0} product{products?.length === 1 ? "" : "s"}
        </p>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
        >
          <Plus className="h-4 w-4" /> Add New Product
        </Link>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        {products === null ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
            <Spinner /> Loading...
          </div>
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">
            No products yet. Click “Add New Product” to create one.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-4 py-3 font-medium">Image</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Variants</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Featured</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-cream">
                        {p.images?.[0] ? (
                          <Image
                            src={p.images[0]}
                            alt={p.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl">
                            🍯
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{p.name}</p>
                      <p className="text-xs text-muted">/{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {categoryLabel(p.category)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {p.variants?.length ?? 0}
                      {p.variants?.length ? (
                        <span className="ml-1 text-xs">
                          (from{" "}
                          {formatPrice(
                            Math.min(...p.variants.map((v) => effectivePrice(v)))
                          )}
                          )
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {p.active ? (
                        <Badge tone="green">Active</Badge>
                      ) : (
                        <Badge tone="grey">Hidden</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.featured ? (
                        <Badge tone="amber">Featured</Badge>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/products/new?slug=${p.slug}`}
                          title="Edit"
                          className="rounded-lg p-2 text-muted hover:bg-forest/10 hover:text-forest"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          title={p.active ? "Hide" : "Show"}
                          disabled={busy === p.id}
                          onClick={() => patch(p, { active: !p.active })}
                          className="rounded-lg p-2 text-muted hover:bg-forest/10 hover:text-forest disabled:opacity-40"
                        >
                          {p.active ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Toggle featured"
                          disabled={busy === p.id}
                          onClick={() => patch(p, { featured: !p.featured })}
                          className={`rounded-lg p-2 hover:bg-honey/15 disabled:opacity-40 ${
                            p.featured ? "text-honey" : "text-muted"
                          }`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              p.featured ? "fill-current" : ""
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          disabled={busy === p.id}
                          onClick={() => remove(p)}
                          className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
