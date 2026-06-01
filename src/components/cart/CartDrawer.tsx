"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import CartItem from "@/components/cart/CartItem";
import Button from "@/components/ui/Button";
import {
  FREE_SHIPPING_THRESHOLD,
  amountToFreeShipping,
  formatPrice,
} from "@/lib/utils";

export default function CartDrawer() {
  const router = useRouter();
  const {
    items,
    count,
    subtotal,
    shipping,
    total,
    isOpen,
    closeCart,
  } = useCart();

  const remaining = amountToFreeShipping(subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const goCheckout = () => {
    closeCart();
    router.push("/checkout");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-white shadow-soft-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-serif text-lg text-ink">
                Your Cart{" "}
                <span className="text-muted">
                  ({count} {count === 1 ? "item" : "items"})
                </span>
              </h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="rounded-full p-2 text-muted hover:bg-cream hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream">
                  <ShoppingBag className="h-9 w-9 text-forest/50" />
                </div>
                <div>
                  <p className="font-serif text-xl text-ink">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Discover our traditional preserves.
                  </p>
                </div>
                <Button onClick={() => { closeCart(); router.push("/shop"); }}>
                  Start Shopping
                </Button>
              </div>
            ) : (
              <>
                {/* Items */}
                <div className="drawer-scroll flex-1 divide-y divide-line overflow-y-auto px-5">
                  {items.map((item) => (
                    <CartItem key={item.variantId} item={item} />
                  ))}
                </div>

                {/* Free shipping progress */}
                <div className="border-t border-line px-5 pt-4">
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
                    <motion.div
                      className="h-full rounded-full bg-forest"
                      initial={false}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="space-y-2 px-5 py-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-medium text-ink">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Shipping</span>
                    {shipping === 0 ? (
                      <span className="font-semibold text-success">FREE</span>
                    ) : (
                      <span className="font-medium text-ink">
                        {formatPrice(shipping)}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between border-t border-line pt-2.5">
                    <span className="font-semibold text-ink">Total</span>
                    <span className="text-xl font-bold text-amber">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 border-t border-line px-5 py-4">
                  <Button fullWidth size="lg" onClick={goCheckout}>
                    Checkout
                  </Button>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="block w-full text-center text-sm text-muted hover:text-forest"
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
