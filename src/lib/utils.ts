/**
 * Shared utility helpers for Saghar Murabajaat.
 */

/** Format a number as "PKR 1,500". */
export function formatPrice(amount: number): string {
  const rounded = Math.round(amount);
  return `PKR ${rounded.toLocaleString("en-PK")}`;
}

/** Flat-rate shipping: free at/above PKR 2,000, otherwise PKR 200. */
export const FREE_SHIPPING_THRESHOLD = 2000;
export const FLAT_SHIPPING = 200;

export function getShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
}

/** Amount remaining before free shipping kicks in (0 if already qualified). */
export function amountToFreeShipping(subtotal: number): number {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
}

export type StockStatus = {
  label: string;
  color: string; // text color class
  dotColor: string; // dot background class
  inStock: boolean;
};

/** Map a stock count to a labelled status used by badges. */
export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) {
    return {
      label: "Out of Stock",
      color: "text-danger",
      dotColor: "bg-danger",
      inStock: false,
    };
  }
  if (stock <= 10) {
    return {
      label: `Only ${stock} left`,
      color: "text-amber",
      dotColor: "bg-honey",
      inStock: true,
    };
  }
  return {
    label: "In Stock",
    color: "text-success",
    dotColor: "bg-success",
    inStock: true,
  };
}

/** Convert arbitrary text into a URL-safe slug. */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Build an order number like "SGR-2024-0001".
 * `sequence` is the count of existing orders for the year (server-supplied).
 */
export function generateOrderNumber(sequence: number, year?: number): string {
  const y = year ?? new Date().getFullYear();
  const padded = String(sequence).padStart(4, "0");
  return `SGR-${y}-${padded}`;
}

/** Combine class names, dropping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Human label for a product category slug. */
export const CATEGORIES = [
  { slug: "muraba", label: "Muraba", blurb: "Traditional Fruit Preserves" },
  { slug: "gulqand", label: "Gulqand", blurb: "Rose Petal Preserve" },
  { slug: "achar", label: "Achar", blurb: "Traditional Pickles" },
  { slug: "sharbat", label: "Sharbat", blurb: "Herbal Syrups" },
] as const;

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

/** Pakistani cities for the checkout dropdown + province mapping. */
export const PK_CITIES: { city: string; province: string }[] = [
  { city: "Karachi", province: "Sindh" },
  { city: "Lahore", province: "Punjab" },
  { city: "Islamabad", province: "Islamabad Capital Territory" },
  { city: "Rawalpindi", province: "Punjab" },
  { city: "Faisalabad", province: "Punjab" },
  { city: "Multan", province: "Punjab" },
  { city: "Peshawar", province: "Khyber Pakhtunkhwa" },
  { city: "Quetta", province: "Balochistan" },
  { city: "Sialkot", province: "Punjab" },
  { city: "Gujranwala", province: "Punjab" },
  { city: "Hyderabad", province: "Sindh" },
  { city: "Sukkur", province: "Sindh" },
  { city: "Abbottabad", province: "Khyber Pakhtunkhwa" },
  { city: "Mardan", province: "Khyber Pakhtunkhwa" },
];

export const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Kashmir",
];

export function provinceForCity(city: string): string {
  return PK_CITIES.find((c) => c.city === city)?.province ?? "";
}

/** Build a wa.me link with a prefilled message. */
export function whatsappLink(message?: string): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP ?? "923001234567";
  const text = encodeURIComponent(message ?? "Hi! I want to place an order.");
  return `https://wa.me/${number}?text=${text}`;
}

/** Pick the effective (sale-aware) price for a variant. */
export function effectivePrice(v: {
  price: number;
  salePrice?: number | null;
}): number {
  return v.salePrice != null && v.salePrice < v.price ? v.salePrice : v.price;
}
