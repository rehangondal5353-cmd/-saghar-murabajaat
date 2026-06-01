import { z } from "zod";

/** Pakistani mobile number: 03XX-XXXXXXX (11 digits, dashes/spaces stripped). */
export const PK_PHONE_REGEX = /^03[0-9]{9}$/;

export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => PK_PHONE_REGEX.test(v), {
    message: "Please enter a valid Pakistani phone number",
  });

/** A single line item submitted from the cart at checkout. */
export const orderItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  name: z.string().min(1),
  weight: z.string().min(1),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive().max(99),
});

/** Payload for POST /api/orders. Totals are recomputed server-side. */
export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name").max(80),
  customerPhone: phoneSchema,
  customerEmail: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().min(8, "Please enter a complete address").max(300),
  city: z.string().trim().min(2, "Please select a city").max(60),
  province: z.string().trim().min(2, "Province is required").max(60),
  postalCode: z.string().trim().max(15).optional().or(z.literal("")),
  country: z.string().trim().default("Pakistan"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  paymentMethod: z.literal("cash_on_delivery").default("cash_on_delivery"),
  items: z.array(orderItemSchema).min(1, "Your cart is empty"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/** Variant payload for product create/update (admin). */
export const variantSchema = z.object({
  id: z.string().optional(),
  weight: z.string().trim().min(1, "Weight is required"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  salePrice: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
});

/** Admin product create/update payload. */
export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  slug: z.string().trim().min(2).max(140),
  category: z.enum(["muraba", "gulqand", "achar", "sharbat"]),
  description: z.string().trim().min(10, "Description is required"),
  benefits: z.string().trim().optional().or(z.literal("")),
  howToUse: z.string().trim().optional().or(z.literal("")),
  images: z.array(z.string().url("Enter a valid image URL")).default([]),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  variants: z.array(variantSchema).min(1, "Add at least one variant"),
});

export type ProductInput = z.infer<typeof productSchema>;

/** Contact form payload. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email"),
  message: z.string().trim().min(5, "Please enter a message").max(1000),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Product review payload. */
export const reviewSchema = z.object({
  productId: z.string().min(1, "Missing product"),
  name: z.string().trim().min(2, "Please enter your name").max(80),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Please select a rating")
    .max(5, "Rating must be 1–5"),
  comment: z.string().trim().max(600).optional().or(z.literal("")),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

/** Admin login. */
export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password is required"),
});

/** Allowed order statuses (admin status updates). */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});
