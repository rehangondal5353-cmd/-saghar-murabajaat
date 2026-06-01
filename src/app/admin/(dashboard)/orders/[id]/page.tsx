"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { ORDER_STATUSES } from "@/lib/validations";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/lib/types";

export default function AdminOrderDetail({
  params,
}: {
  params: { id: string };
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/orders/${params.id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!active) return;
        setOrder(d.order);
        setStatus(d.order.status);
      })
      .catch(() => active && setNotFound(true));
    return () => {
      active = false;
    };
  }, [params.id]);

  const updateStatus = async () => {
    if (!order) return;
    setSaving(true);
    setSaved(false);
    const res = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setSaving(false);
    if (res.ok) {
      const d = await res.json();
      setOrder(d.order);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  if (notFound) {
    return (
      <div className="rounded-2xl border border-line bg-white p-10 text-center">
        <p className="font-serif text-xl text-ink">Order not found</p>
        <Link
          href="/admin/orders"
          className="mt-4 inline-block text-sm font-medium text-forest hover:underline"
        >
          ← All Orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted">
        <Spinner /> Loading order...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
      >
        <ChevronLeft className="h-4 w-4" /> All Orders
      </Link>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Order info */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Order Info
          </h2>
          <p className="mt-2 font-mono text-sm text-amber">
            {order.orderNumber}
          </p>
          <p className="text-xs text-muted">
            {new Date(order.createdAt).toLocaleString("en-PK")}
          </p>

          <div className="mt-4">
            <p className="mb-1.5 text-sm font-medium text-ink">Status</p>
            <div className="mb-3">
              <StatusBadge status={order.status} />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm capitalize outline-none focus:border-forest"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>
            <Button
              fullWidth
              className="mt-3"
              loading={saving}
              disabled={saving || status === order.status}
              onClick={updateStatus}
            >
              Update Status
            </Button>
            {saved && (
              <p className="mt-2 text-center text-xs text-success">
                ✓ Status updated
              </p>
            )}
          </div>
        </div>

        {/* Customer */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Customer Details
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="font-medium text-ink">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-muted">Phone</dt>
              <dd className="font-medium text-ink">{order.customerPhone}</dd>
            </div>
            {order.customerEmail && (
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-ink">{order.customerEmail}</dd>
              </div>
            )}
            <div>
              <dt className="text-muted">Delivery Address</dt>
              <dd className="font-medium text-ink">
                {order.address}, {order.city}, {order.province}
                {order.postalCode ? ` ${order.postalCode}` : ""}, {order.country}
              </dd>
            </div>
            {order.notes && (
              <div>
                <dt className="text-muted">Notes</dt>
                <dd className="text-ink">{order.notes}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Items */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-serif text-lg font-semibold text-ink">
            Order Items
          </h2>
          <div className="mt-3 divide-y divide-line">
            {order.items.map((i) => (
              <div key={i.id} className="flex justify-between py-2 text-sm">
                <span className="text-ink">
                  {i.name}{" "}
                  <span className="text-muted">
                    ({i.weight}) × {i.quantity}
                  </span>
                </span>
                <span className="font-medium">
                  {formatPrice(i.price * i.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Shipping</span>
              <span>
                {order.shippingCost === 0
                  ? "FREE"
                  : formatPrice(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-semibold">
              <span>Total</span>
              <span className="text-amber">{formatPrice(order.total)}</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-3 py-1 text-xs font-medium text-forest">
              💵 Cash on Delivery
            </span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-serif text-lg font-semibold text-ink">
          Order Timeline
        </h2>
        <ol className="mt-4 space-y-4">
          {ORDER_STATUSES.filter((s) => s !== "cancelled").map((s, i) => {
            const reachedIndex = ORDER_STATUSES.indexOf(
              order.status as (typeof ORDER_STATUSES)[number]
            );
            const done = order.status !== "cancelled" && i <= reachedIndex;
            return (
              <li key={s} className="flex items-center gap-3">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    done ? "bg-forest text-white" : "bg-line text-muted"
                  }`}
                >
                  {i + 1}
                </span>
                <span
                  className={`text-sm capitalize ${
                    done ? "font-medium text-ink" : "text-muted"
                  }`}
                >
                  {s}
                </span>
                {s === order.status && (
                  <span className="text-xs text-muted">
                    · {new Date(order.updatedAt).toLocaleString("en-PK")}
                  </span>
                )}
              </li>
            );
          })}
          {order.status === "cancelled" && (
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-danger text-xs font-bold text-white">
                ✕
              </span>
              <span className="text-sm font-medium text-danger">Cancelled</span>
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
