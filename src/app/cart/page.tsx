"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import CartItem from "@/components/cart/CartItem";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useCart } from "@/components/cart/CartContext";
import {
  FREE_SHIPPING_THRESHOLD,
  amountToFreeShipping,
  formatPrice,
} from "@/lib/utils";

export default function CartPage() {
  const router = useRouter();
  const { items, subtotal, shipping, total } = useCart();
  const remaining = amountToFreeShipping(subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-6xl py-10">
        <h1 className="font-serif text-3xl font-bold text-ink">Your Cart</h1>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon="🛍️"
              title="Your cart is empty"
              description="Discover our traditional preserves and add your favourites."
              action={
                <Button onClick={() => router.push("/shop")}>
                  Start Shopping
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            {/* Items */}
            <div className="divide-y divide-line rounded-2xl border border-line bg-white px-5">
              {items.map((item) => (
                <CartItem key={item.variantId} item={item} />
              ))}
            </div>

            {/* Summary */}
            <div className="h-fit rounded-2xl border border-line bg-cream p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Order Summary
              </h2>

              <div className="mt-4">
                {remaining > 0 ? (
                  <p className="text-xs text-muted">
                    Add{" "}
                    <span className="font-semibold text-amber">
                      {formatPrice(remaining)}
                    </span>{" "}
                    more for free shipping!
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-success">
                    🎉 You&apos;ve unlocked free shipping!
                  </p>
                )}
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-forest transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Shipping</span>
                  {shipping === 0 ? (
                    <span className="font-semibold text-success">FREE</span>
                  ) : (
                    <span className="font-medium">{formatPrice(shipping)}</span>
                  )}
                </div>
                <div className="flex justify-between border-t border-line pt-3">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-amber">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <Button
                fullWidth
                size="lg"
                className="mt-5"
                onClick={() => router.push("/checkout")}
              >
                Proceed to Checkout
              </Button>
              <Link
                href="/shop"
                className="mt-3 block text-center text-sm text-muted hover:text-forest"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
