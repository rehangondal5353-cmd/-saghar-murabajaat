"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Plus, Trash2, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import ImageUploader from "@/components/admin/ImageUploader";
import { CATEGORIES, slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validations";
import type { Product } from "@/lib/types";

type VariantRow = {
  weight: string;
  price: string;
  salePrice: string;
  stock: string;
};

const EMPTY_VARIANTS: VariantRow[] = [
  { weight: "500g", price: "", salePrice: "", stock: "50" },
  { weight: "1000g", price: "", salePrice: "", stock: "50" },
];

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-forest";

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 rounded border-line accent-forest"
        />
        <span className="text-sm font-medium text-ink">{label}</span>
      </span>
      {/* visual switch mirrors the checkbox state (read-only, not focusable) */}
      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-forest" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
    </label>
  );
}

function ProductForm() {
  const router = useRouter();
  const params = useSearchParams();
  const editSlug = params.get("slug");
  const isEdit = Boolean(editSlug);

  const [loading, setLoading] = useState(isEdit);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("muraba");
  const [description, setDescription] = useState("");
  const [benefits, setBenefits] = useState("");
  const [howToUse, setHowToUse] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);
  const [variants, setVariants] = useState<VariantRow[]>(EMPTY_VARIANTS);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Load existing product for editing
  useEffect(() => {
    if (!editSlug) return;
    fetch(`/api/products/${editSlug}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        const p: Product = d.product;
        setName(p.name);
        setSlug(p.slug);
        setSlugTouched(true);
        setCategory(p.category);
        setDescription(p.description);
        setBenefits(p.benefits ?? "");
        setHowToUse(p.howToUse ?? "");
        setImages(p.images ?? []);
        setFeatured(p.featured);
        setActive(p.active);
        setVariants(
          (p.variants ?? []).map((v) => ({
            weight: v.weight,
            price: String(v.price),
            salePrice: v.salePrice != null ? String(v.salePrice) : "",
            stock: String(v.stock),
          }))
        );
      })
      .catch(() => setError("Could not load product."))
      .finally(() => setLoading(false));
  }, [editSlug]);

  // Auto-slug from name unless manually edited
  useEffect(() => {
    if (!slugTouched) setSlug(slugify(name));
  }, [name, slugTouched]);

  const addImage = () => {
    const url = imageInput.trim();
    if (url && !images.includes(url)) setImages([...images, url]);
    setImageInput("");
  };

  const setVariant = (i: number, patch: Partial<VariantRow>) =>
    setVariants((vs) => vs.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));

  const addVariant = () =>
    setVariants((vs) => [
      ...vs,
      { weight: "", price: "", salePrice: "", stock: "0" },
    ]);

  const removeVariant = (i: number) =>
    setVariants((vs) => vs.filter((_, idx) => idx !== i));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name,
      slug: slug || slugify(name),
      category,
      description,
      benefits,
      howToUse,
      images,
      featured,
      active,
      variants: variants.map((v) => ({
        weight: v.weight,
        price: Number(v.price),
        salePrice: v.salePrice ? Number(v.salePrice) : null,
        stock: Number(v.stock || 0),
      })),
    };

    const parsed = productSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setError(first ? `${first.path.join(".")}: ${first.message}` : "Invalid input");
      return;
    }

    setSaving(true);
    const res = await fetch(
      isEdit ? `/api/products/${editSlug}` : "/api/products",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      }
    );
    setSaving(false);

    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Could not save product.");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted">
        <Spinner /> Loading product...
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-sm font-medium text-forest hover:underline"
      >
        <ChevronLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-ink">
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      {error && (
        <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left: main fields */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Product Name *
                </span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  URL Slug
                </span>
                <input
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Category *
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputCls}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Description *
                </span>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Health Benefits
                </span>
                <textarea
                  rows={2}
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  placeholder="Separate with | e.g. Rich in Vitamin C | Boosts immunity"
                  className={inputCls}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  How to Use
                </span>
                <textarea
                  rows={2}
                  value={howToUse}
                  onChange={(e) => setHowToUse(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>
          </div>

          {/* Images */}
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Product Images
            </h3>

            {/* Direct upload (Cloudinary) */}
            <div className="mt-3">
              <ImageUploader
                onUploaded={(url) =>
                  setImages((prev) =>
                    prev.includes(url) ? prev : [...prev, url]
                  )
                }
              />
            </div>

            {/* Or paste a URL */}
            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted">
              Or paste an image URL
            </p>
            <div className="mt-2 flex gap-2">
              <input
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addImage();
                  }
                }}
                placeholder="https://..."
                className={inputCls}
              />
              <Button type="button" variant="outline" onClick={addImage}>
                Add
              </Button>
            </div>
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {images.map((src, i) => (
                  <div
                    key={src + i}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-cream"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Image ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages(images.filter((_, idx) => idx !== i))
                      }
                      className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants */}
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-ink">
                Product Variants
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addVariant}
              >
                <Plus className="h-4 w-4" /> Add Variant
              </Button>
            </div>

            <div className="mt-4 space-y-3">
              {variants.map((v, i) => (
                <div
                  key={i}
                  className="grid grid-cols-2 gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]"
                >
                  <label className="text-xs">
                    <span className="mb-1 block text-muted">Weight</span>
                    <input
                      value={v.weight}
                      onChange={(e) => setVariant(i, { weight: e.target.value })}
                      placeholder="500g"
                      className={inputCls}
                    />
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block text-muted">Price (PKR)</span>
                    <input
                      value={v.price}
                      onChange={(e) => setVariant(i, { price: e.target.value })}
                      type="number"
                      min="0"
                      className={inputCls}
                    />
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block text-muted">Sale (PKR)</span>
                    <input
                      value={v.salePrice}
                      onChange={(e) =>
                        setVariant(i, { salePrice: e.target.value })
                      }
                      type="number"
                      min="0"
                      className={inputCls}
                    />
                  </label>
                  <label className="text-xs">
                    <span className="mb-1 block text-muted">Stock</span>
                    <input
                      value={v.stock}
                      onChange={(e) => setVariant(i, { stock: e.target.value })}
                      type="number"
                      min="0"
                      className={inputCls}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    disabled={variants.length === 1}
                    className="flex items-end justify-center pb-2.5 text-muted hover:text-danger disabled:opacity-30"
                    title="Remove variant"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: settings */}
        <div className="space-y-4">
          <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Settings
            </h3>
            <Toggle label="Featured" checked={featured} onChange={setFeatured} />
            <Toggle label="Active" checked={active} onChange={setActive} />
          </div>

          <Button type="submit" fullWidth size="lg" loading={saving}>
            {isEdit ? "Save Changes" : "Save Product"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default function NewProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted">
          <Spinner /> Loading...
        </div>
      }
    >
      <ProductForm />
    </Suspense>
  );
}
