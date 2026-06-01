"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import WeightSelector from "@/components/shop/WeightSelector";
import Stars from "@/components/shop/Stars";
import Button from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import {
  categoryLabel,
  cn,
  effectivePrice,
  formatPrice,
  getStockStatus,
  whatsappLink,
} from "@/lib/utils";
import type { Product } from "@/lib/types";

const HIGHLIGHTS = [
  { icon: "🌿", label: "100% Natural" },
  { icon: "🏺", label: "Traditional Recipe" },
  { icon: "📦", label: "Secure Packaging" },
  { icon: "🚚", label: "Fast Delivery" },
];

type Tab = "description" | "benefits" | "howToUse";

function pipeList(text?: string | null): string[] {
  if (!text) return [];
  return text
    .split(/[|\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ProductDetail({
  product,
  reviewSummary,
}: {
  product: Product;
  reviewSummary?: { average: number; count: number };
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const variants = useMemo(() => product.variants ?? [], [product.variants]);

  const [imgIndex, setImgIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(
    variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id ?? ""
  );
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>("description");
  const [adding, setAdding] = useState(false);

  const selected = useMemo(
    () => variants.find((v) => v.id === selectedId) ?? variants[0],
    [variants, selectedId]
  );
  const stock = getStockStatus(selected?.stock ?? 0);
  const unit = selected ? effectivePrice(selected) : 0;
  const hasSale =
    selected?.salePrice != null && selected.salePrice < selected.price;
  const savings = hasSale ? selected!.price - selected!.salePrice! : 0;

  const images = product.images?.length ? product.images : [];

  const buildItem = () => ({
    productId: product.id,
    variantId: selected!.id,
    slug: product.slug,
    name: product.name,
    weight: selected!.weight,
    price: unit,
    image: images[0] ?? null,
    quantity: qty,
    maxStock: selected!.stock,
  });

  const addToCart = (openDrawer = true) => {
    if (!selected || !stock.inStock) return;
    setAdding(true);
    addItem(buildItem(), openDrawer);
    setTimeout(() => setAdding(false), 400);
  };

  const buyNow = () => {
    if (!selected || !stock.inStock) return;
    addItem(buildItem(), false);
    router.push("/checkout");
  };

  const waMessage = `Hi! I'd like to order:\n${product.name} (${selected?.weight}) x${qty}\nTotal: ${formatPrice(unit * qty)}`;

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-7xl py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1 text-sm text-muted">
          <Link href="/" className="hover:text-forest">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/shop" className="hover:text-forest">
            Shop
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href={`/shop/${product.category}`}
            className="hover:text-forest"
          >
            {categoryLabel(product.category)}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream shadow-soft">
              {images[imgIndex] ? (
                <Image
                  src={images[imgIndex]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-opacity duration-300"
                  priority
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[8rem]">
                  🍯
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {images.slice(0, 4).map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setImgIndex(i)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-xl bg-cream ring-2 transition-all",
                      i === imgIndex ? "ring-forest" : "ring-transparent"
                    )}
                  >
                    <Image
                      src={src}
                      alt={`${product.name} ${i + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <span className="inline-flex items-center rounded-full bg-forest/10 px-3 py-1 text-xs font-medium text-forest">
              {categoryLabel(product.category)}
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold text-ink">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-2">
              {reviewSummary && reviewSummary.count > 0 ? (
                <>
                  <Stars value={reviewSummary.average} size={16} />
                  <span className="text-sm font-medium text-ink">
                    {reviewSummary.average.toFixed(1)}
                  </span>
                  <a
                    href="#reviews"
                    className="text-sm text-muted hover:text-forest"
                  >
                    ({reviewSummary.count} review
                    {reviewSummary.count === 1 ? "" : "s"})
                  </a>
                </>
              ) : (
                <>
                  <Stars value={0} size={16} />
                  <a href="#reviews" className="text-sm text-muted hover:text-forest">
                    No reviews yet — be the first
                  </a>
                </>
              )}
            </div>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-amber">
                {formatPrice(unit)}
              </span>
              {hasSale && (
                <>
                  <span className="text-lg text-muted line-through">
                    {formatPrice(selected!.price)}
                  </span>
                  <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
                    You save {formatPrice(savings)}
                  </span>
                </>
              )}
            </div>

            <hr className="my-6 border-line" />

            {/* Weight */}
            <div>
              <p className="text-sm font-medium text-ink">Select Weight:</p>
              <div className="mt-3">
                <WeightSelector
                  variants={variants}
                  selectedId={selectedId}
                  onSelect={(id) => {
                    setSelectedId(id);
                    setQty(1);
                  }}
                  size="md"
                  showPrice
                />
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-6">
              <p className="text-sm font-medium text-ink">Quantity:</p>
              <div className="mt-3 inline-flex items-center rounded-xl border border-line">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease"
                  className="flex h-11 w-11 items-center justify-center text-ink hover:text-forest"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-medium">{qty}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(selected?.stock ?? 99, q + 1))
                  }
                  disabled={qty >= (selected?.stock ?? 99)}
                  aria-label="Increase"
                  className="flex h-11 w-11 items-center justify-center text-ink hover:text-forest disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <Button
                fullWidth
                size="lg"
                loading={adding}
                disabled={!stock.inStock}
                onClick={() => addToCart(true)}
              >
                <ShoppingCart className="h-5 w-5" /> Add to Cart
              </Button>
              <Button
                fullWidth
                size="lg"
                variant="amber"
                disabled={!stock.inStock}
                onClick={buyNow}
              >
                Buy Now
              </Button>
              <a
                href={whatsappLink(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-medium text-ink transition-colors hover:border-[#25D366] hover:bg-[#25D366]/5"
              >
                <WhatsAppIcon size={20} className="text-[#25D366]" /> Order on
                WhatsApp
              </a>
            </div>

            {/* Stock */}
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className={cn("h-2.5 w-2.5 rounded-full", stock.dotColor)} />
              <span className={stock.color}>{stock.label}</span>
            </div>

            {/* Highlights */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {HIGHLIGHTS.map((h) => (
                <div
                  key={h.label}
                  className="flex items-center gap-2 rounded-xl bg-cream px-4 py-3 text-sm text-ink"
                >
                  <span className="text-lg">{h.icon}</span> {h.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-14">
          <div className="flex flex-wrap gap-2 border-b border-line">
            {(
              [
                ["description", "Description"],
                ["benefits", "Health Benefits"],
                ["howToUse", "How to Use"],
              ] as [Tab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  "-mb-px border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                  tab === key
                    ? "border-forest text-forest"
                    : "border-transparent text-muted hover:text-ink"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="prose-sm mt-6 max-w-3xl text-ink/80">
            {tab === "description" && (
              <p className="leading-relaxed">{product.description}</p>
            )}

            {tab === "benefits" && (
              <div>
                {pipeList(product.benefits).length ? (
                  <ul className="space-y-2">
                    {pipeList(product.benefits).map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Benefit information coming soon.</p>
                )}
                <p className="mt-4 text-xs italic text-muted">
                  Consult a healthcare professional before use.
                </p>
              </div>
            )}

            {tab === "howToUse" && (
              <div className="space-y-4">
                {product.howToUse ? (
                  <p className="leading-relaxed">{product.howToUse}</p>
                ) : (
                  <p>Usage instructions coming soon.</p>
                )}
                <div className="rounded-xl bg-cream p-4 text-sm">
                  <p className="flex items-center gap-2 font-medium text-ink">
                    <Package className="h-4 w-4 text-forest" /> Storage
                  </p>
                  <p className="mt-1 text-muted">
                    Store in a cool, dry place away from direct sunlight. Use a
                    clean, dry spoon each time. Refrigeration extends freshness.
                  </p>
                  <p className="mt-3 flex items-center gap-2 font-medium text-ink">
                    <Truck className="h-4 w-4 text-forest" /> Serving
                  </p>
                  <p className="mt-1 text-muted">
                    Best enjoyed daily as part of a balanced routine.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
