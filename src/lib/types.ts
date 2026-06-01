/** Serializable shapes shared between server and client components. */

export type Variant = {
  id: string;
  weight: string;
  price: number;
  salePrice: number | null;
  stock: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  benefits: string | null;
  howToUse: string | null;
  category: string;
  images: string[];
  featured: boolean;
  active: boolean;
  variants: Variant[];
  createdAt?: string;
  updatedAt?: string;
};

export type CartItem = {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  weight: string;
  price: number; // effective unit price (sale-aware)
  image: string | null;
  quantity: number;
  maxStock: number;
};

export type OrderItem = {
  id: string;
  name: string;
  weight: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  address: string;
  city: string;
  province: string;
  postalCode: string | null;
  country: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  status: string;
  paymentMethod: string;
  notes: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};
