"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Button from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { formatPrice, whatsappLink } from "@/lib/utils";
import type { Order } from "@/lib/types";

export default function OrderSuccessPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("saghar-last-order");
      if (raw) setOrder(JSON.parse(raw) as Order);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-2xl py-16 text-center">
        {/* Animated check */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-forest"
        >
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.3 }}
          >
            <Check className="h-12 w-12 text-white" strokeWidth={3} />
          </motion.div>
        </motion.div>

        <h1 className="mt-8 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Order Placed Successfully!
        </h1>
        <p className="mt-2 text-muted">Thank you for your order</p>

        {/* Order number */}
        {ready && order && (
          <>
            <div className="mx-auto mt-8 max-w-xs rounded-2xl border-2 border-forest/30 bg-forest/5 px-6 py-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Your Order Number
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber">
                {order.orderNumber}
              </p>
            </div>

            {/* Details card */}
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-white p-6 text-left">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Order Details
              </h2>
              <div className="mt-3 divide-y divide-line">
                {order.items.map((i) => (
                  <div
                    key={i.id}
                    className="flex justify-between py-2 text-sm"
                  >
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
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-amber">{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mt-4 border-t border-line pt-3 text-sm">
                <p className="font-medium text-ink">Delivery Address</p>
                <p className="mt-1 text-muted">
                  {order.customerName}, {order.customerPhone}
                  <br />
                  {order.address}, {order.city}, {order.province}
                </p>
                <p className="mt-2 text-muted">
                  Payment:{" "}
                  <span className="font-medium text-ink">Cash on Delivery</span>
                </p>
              </div>
            </div>

            {/* Info box */}
            <div className="mx-auto mt-6 max-w-md rounded-2xl bg-forest/5 p-5 text-left text-sm text-ink">
              <p>📦 Your order will be delivered in 3-5 business days.</p>
              <p className="mt-2">
                💵 Please keep{" "}
                <span className="font-semibold text-amber">
                  {formatPrice(order.total)}
                </span>{" "}
                ready for the delivery agent.
              </p>
            </div>
          </>
        )}

        {ready && !order && (
          <p className="mx-auto mt-8 max-w-md text-sm text-muted">
            Your order has been received. A confirmation has been recorded.
          </p>
        )}

        {/* Buttons */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={whatsappLink(
              order
                ? `Hi! I'd like to track my order ${order.orderNumber}.`
                : "Hi! I'd like to track my order."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 text-sm font-medium text-white transition-colors hover:bg-[#1fae57]"
          >
            <WhatsAppIcon size={18} /> Track on WhatsApp
          </a>
          <Link href="/shop">
            <Button variant="outline" fullWidth>
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
