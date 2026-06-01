import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { createOrderSchema } from "@/lib/validations";
import { generateOrderNumber, getShipping } from "@/lib/utils";
import { getClientIp, rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

// GET /api/orders?status=pending  (admin only)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const orders = await prisma.order.findMany({
    where: status && status !== "all" ? { status } : {},
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

// POST /api/orders  (public — customer checkout)
export async function POST(req: NextRequest) {
  // Rate limit: max 5 orders per IP per hour.
  const ip = getClientIp(req.headers);
  const limit = rateLimit(`order:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many orders. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }
  const data = parsed.data;

  // Re-price every line from the DB — never trust client prices/totals.
  const variantIds = data.items.map((i) => i.variantId);
  const variants = await prisma.variant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  });

  const lineItems: {
    productId: string;
    variantId: string;
    name: string;
    weight: string;
    price: number;
    quantity: number;
  }[] = [];

  for (const item of data.items) {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || !variant.product.active) {
      return NextResponse.json(
        { error: `An item in your cart is no longer available.` },
        { status: 409 }
      );
    }
    if (variant.stock < item.quantity) {
      return NextResponse.json(
        {
          error: `Only ${variant.stock} of "${variant.product.name}" left in stock.`,
        },
        { status: 409 }
      );
    }
    const unit =
      variant.salePrice != null && variant.salePrice < variant.price
        ? variant.salePrice
        : variant.price;
    lineItems.push({
      productId: variant.productId,
      variantId: variant.id,
      name: variant.product.name,
      weight: variant.weight,
      price: unit,
      quantity: item.quantity,
    });
  }

  const subtotal = lineItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingCost = getShipping(subtotal);
  const total = subtotal + shippingCost;

  // Create order + decrement stock atomically; order number from yearly count.
  try {
    const order = await prisma.$transaction(async (tx) => {
      const year = new Date().getFullYear();
      const start = new Date(year, 0, 1);
      const count = await tx.order.count({
        where: { createdAt: { gte: start } },
      });
      const orderNumber = generateOrderNumber(count + 1, year);

      // Decrement stock with guards.
      for (const li of lineItems) {
        await tx.variant.update({
          where: { id: li.variantId },
          data: { stock: { decrement: li.quantity } },
        });
      }

      return tx.order.create({
        data: {
          orderNumber,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || null,
          address: data.address,
          city: data.city,
          province: data.province,
          postalCode: data.postalCode || null,
          country: data.country || "Pakistan",
          subtotal,
          shippingCost,
          discount: 0,
          total,
          status: "pending",
          paymentMethod: "cash_on_delivery",
          notes: data.notes || null,
          items: { create: lineItems },
        },
        include: { items: true },
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    // Retry once on the rare orderNumber unique collision.
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Could not place order, please try again." },
        { status: 409 }
      );
    }
    console.error("Order creation failed:", err);
    return NextResponse.json(
      { error: "Something went wrong placing your order." },
      { status: 500 }
    );
  }
}
