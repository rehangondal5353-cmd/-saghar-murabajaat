"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import Spinner from "@/components/ui/Spinner";
import { ORDER_STATUSES } from "@/lib/validations";
import { cn, formatPrice } from "@/lib/utils";
import type { Order } from "@/lib/types";

const TABS = ["all", ...ORDER_STATUSES] as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => active && setOrders(d.orders ?? []))
      .catch(() => active && setOrders([]));
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders?.length ?? 0 };
    for (const s of ORDER_STATUSES) c[s] = 0;
    (orders ?? []).forEach((o) => {
      c[o.status] = (c[o.status] ?? 0) + 1;
    });
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    let list = orders ?? [];
    if (tab !== "all") list = list.filter((o) => o.status === tab);
    const q = query.trim().toLowerCase();
    if (q)
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q) ||
          o.city.toLowerCase().includes(q)
      );
    return list;
  }, [orders, tab, query]);

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by order #, name, phone, city..."
          className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-sm outline-none focus:border-forest"
        />
      </div>

      {/* Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors",
              tab === t
                ? "bg-forest text-white"
                : "border border-line bg-white text-ink hover:border-forest"
            )}
          >
            {t}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs",
                tab === t ? "bg-white/20" : "bg-line text-muted"
              )}
            >
              {counts[t] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-line bg-white">
        {orders === null ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted">
            <Spinner /> Loading orders...
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-muted">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">City</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-cream/60">
                    <td className="px-5 py-3 font-mono text-xs text-ink">
                      {o.orderNumber}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{o.customerName}</p>
                      <p className="text-xs text-muted">{o.customerPhone}</p>
                    </td>
                    <td className="px-5 py-3 text-muted">{o.city}</td>
                    <td className="px-5 py-3 text-muted">{o.items.length}</td>
                    <td className="px-5 py-3 font-medium text-amber">
                      {formatPrice(o.total)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {new Date(o.createdAt).toLocaleDateString("en-PK")}
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-sm font-medium text-forest hover:underline"
                      >
                        View
                      </Link>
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
