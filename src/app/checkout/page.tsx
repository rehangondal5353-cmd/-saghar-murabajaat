"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, ChevronLeft, Lock } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import {
  PK_CITIES,
  PROVINCES,
  cn,
  formatPrice,
  provinceForCity,
} from "@/lib/utils";
import { PK_PHONE_REGEX } from "@/lib/validations";

const checkoutForm = z.object({
  customerName: z.string().min(2, "Please enter your full name"),
  customerPhone: z
    .string()
    .min(1, "Phone number is required")
    .transform((v) => v.replace(/[\s-]/g, ""))
    .refine((v) => PK_PHONE_REGEX.test(v), {
      message: "Please enter a valid Pakistani phone number",
    }),
  customerEmail: z
    .string()
    .email("Please enter a valid email")
    .optional()
    .or(z.literal("")),
  address: z.string().min(8, "Please enter a complete address"),
  city: z.string().min(2, "Please select a city"),
  province: z.string().min(2, "Province is required"),
  postalCode: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

type CheckoutForm = z.input<typeof checkoutForm>;

const STEPS = ["Contact", "Delivery", "Confirm"] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shipping, total, clear } = useCart();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutForm),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      address: "",
      city: "",
      province: "",
      postalCode: "",
      notes: "",
    },
    mode: "onTouched",
  });

  const values = watch();

  if (items.length === 0) {
    return (
      <div className="container-px mx-auto max-w-3xl py-16">
        <EmptyState
          icon="🛍️"
          title="Your cart is empty"
          description="Add some products before checking out."
          action={<Button onClick={() => router.push("/shop")}>Go to Shop</Button>}
        />
      </div>
    );
  }

  const next = async () => {
    const fields =
      step === 0
        ? (["customerName", "customerPhone", "customerEmail"] as const)
        : (["address", "city", "province"] as const);
    const ok = await trigger(fields);
    if (ok) setStep((s) => Math.min(2, s + 1));
  };

  const onSubmit = async (data: CheckoutForm) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          country: "Pakistan",
          paymentMethod: "cash_on_delivery",
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            name: i.name,
            weight: i.weight,
            price: i.price,
            quantity: i.quantity,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error ?? "Could not place your order.");
        setSubmitting(false);
        return;
      }

      // Stash the placed order for the success page, then clear the cart.
      try {
        sessionStorage.setItem("saghar-last-order", JSON.stringify(json.order));
      } catch {
        /* non-fatal */
      }
      clear();
      router.push("/order-success");
    } catch {
      setServerError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const cityChange = (city: string) => {
    setValue("city", city, { shouldValidate: true });
    const prov = provinceForCity(city);
    if (prov) setValue("province", prov, { shouldValidate: true });
  };

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-6xl py-10">
        <h1 className="font-serif text-3xl font-bold text-ink">Checkout</h1>

        {/* Progress */}
        <div className="mt-6 flex items-center">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                    i <= step
                      ? "bg-forest text-white"
                      : "bg-line text-muted"
                  )}
                >
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-sm font-medium",
                    i <= step ? "text-ink" : "text-muted"
                  )}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-3 h-0.5 flex-1",
                    i < step ? "bg-forest" : "bg-line"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]"
        >
          {/* Left: steps */}
          <div className="rounded-2xl border border-line bg-white p-6">
            {/* STEP 1 */}
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-ink">
                  Contact Information
                </h2>
                <Field label="Full Name" error={errors.customerName?.message}>
                  <input
                    {...register("customerName")}
                    className={inputCls}
                    placeholder="e.g. Ahmad Ali"
                  />
                </Field>
                <Field
                  label="Phone Number"
                  error={errors.customerPhone?.message}
                  hint="Format: 03XX-XXXXXXX"
                >
                  <input
                    {...register("customerPhone")}
                    className={inputCls}
                    placeholder="03001234567"
                    inputMode="tel"
                  />
                </Field>
                <Field
                  label="Email (optional)"
                  error={errors.customerEmail?.message}
                >
                  <input
                    {...register("customerEmail")}
                    className={inputCls}
                    placeholder="you@example.com"
                    type="email"
                  />
                </Field>
                <div className="pt-2">
                  <Button type="button" onClick={next}>
                    Continue →
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl text-ink">
                  Delivery Address
                </h2>
                <Field label="Full Address" error={errors.address?.message}>
                  <textarea
                    {...register("address")}
                    rows={3}
                    className={inputCls}
                    placeholder="House/Flat number, Street, Area"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="City" error={errors.city?.message}>
                    <input
                      list="pk-cities"
                      value={values.city}
                      onChange={(e) => cityChange(e.target.value)}
                      className={inputCls}
                      placeholder="Select or type your city"
                    />
                    <datalist id="pk-cities">
                      {PK_CITIES.map((c) => (
                        <option key={c.city} value={c.city} />
                      ))}
                    </datalist>
                  </Field>
                  <Field label="Province" error={errors.province?.message}>
                    <select {...register("province")} className={inputCls}>
                      <option value="">Select province</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Postal Code (optional)">
                    <input
                      {...register("postalCode")}
                      className={inputCls}
                      placeholder="54000"
                    />
                  </Field>
                </div>
                <Field label="Delivery Notes (optional)">
                  <textarea
                    {...register("notes")}
                    rows={2}
                    className={inputCls}
                    placeholder="Any special instructions for delivery"
                  />
                </Field>
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(0)}
                  >
                    <ChevronLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button type="button" onClick={next}>
                    Continue →
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="font-serif text-xl text-ink">Review & Confirm</h2>

                {/* Items */}
                <div className="rounded-xl border border-line">
                  {items.map((i) => (
                    <div
                      key={i.variantId}
                      className="flex justify-between border-b border-line px-4 py-3 text-sm last:border-0"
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

                {/* Address card */}
                <div className="rounded-xl bg-cream p-4 text-sm">
                  <p className="font-semibold text-ink">{values.customerName}</p>
                  <p className="text-muted">{values.customerPhone}</p>
                  {values.customerEmail && (
                    <p className="text-muted">{values.customerEmail}</p>
                  )}
                  <p className="mt-2 text-muted">
                    {values.address}, {values.city}, {values.province}
                    {values.postalCode ? ` ${values.postalCode}` : ""}
                  </p>
                </div>

                {/* Payment */}
                <div>
                  <p className="text-sm font-medium text-ink">Payment Method</p>
                  <div className="mt-2 flex items-start justify-between rounded-xl border-2 border-forest bg-forest/5 p-4">
                    <div>
                      <p className="font-semibold text-ink">
                        💵 Cash on Delivery
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        Pay the delivery agent when your order arrives. No
                        advance payment required.
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-white">
                      Selected ✓
                    </span>
                  </div>
                </div>

                {serverError && (
                  <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                    {serverError}
                  </p>
                )}

                <div className="flex flex-col gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                  >
                    <ChevronLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    loading={submitting}
                    disabled={submitting}
                  >
                    {submitting ? "Placing your order..." : "Place Order"}
                  </Button>
                  <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
                    <Lock className="h-3.5 w-3.5" /> Your information is safe and
                    secure
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: summary */}
          <div className="h-fit lg:sticky lg:top-24">
            <div className="rounded-2xl border border-line bg-cream p-6">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Order Summary
              </h2>
              <div className="mt-4 space-y-3">
                {items.map((i) => (
                  <div
                    key={i.variantId}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-ink">
                      {i.name}{" "}
                      <span className="text-muted">
                        {i.weight} × {i.quantity}
                      </span>
                    </span>
                    <span className="font-medium">
                      {formatPrice(i.price * i.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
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
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-forest";

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && !error && (
        <span className="mt-1 block text-xs text-muted">{hint}</span>
      )}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
