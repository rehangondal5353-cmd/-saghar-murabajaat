import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { productSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

// GET /api/products/:slug  (slug or id)
export async function GET(_req: NextRequest, { params }: Params) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: params.slug }, { id: params.slug }] },
    include: { variants: { orderBy: { price: "asc" } } },
  });

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

// PATCH /api/products/:slug  (admin) — full update incl. variants
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const current = await prisma.product.findFirst({
    where: { OR: [{ slug: params.slug }, { id: params.slug }] },
  });
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Allow partial quick-toggles (featured/active) without full payload.
  if (
    body &&
    typeof body === "object" &&
    !("variants" in body) &&
    ("featured" in body || "active" in body)
  ) {
    const b = body as { featured?: boolean; active?: boolean };
    const updated = await prisma.product.update({
      where: { id: current.id },
      data: {
        ...(typeof b.featured === "boolean" ? { featured: b.featured } : {}),
        ...(typeof b.active === "boolean" ? { active: b.active } : {}),
      },
      include: { variants: true },
    });
    return NextResponse.json({ product: updated });
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }
  const data = parsed.data;
  const slug = slugify(data.slug || data.name);

  // Ensure slug uniqueness (excluding this product)
  const clash = await prisma.product.findFirst({
    where: { slug, NOT: { id: current.id } },
  });
  if (clash) {
    return NextResponse.json(
      { error: "Another product already uses this slug" },
      { status: 409 }
    );
  }

  // Replace variants wholesale (simple + predictable for admin editing).
  const product = await prisma.$transaction(async (tx) => {
    await tx.variant.deleteMany({ where: { productId: current.id } });
    return tx.product.update({
      where: { id: current.id },
      data: {
        name: data.name,
        slug,
        category: data.category,
        description: data.description,
        benefits: data.benefits || null,
        howToUse: data.howToUse || null,
        images: data.images,
        featured: data.featured,
        active: data.active,
        variants: {
          create: data.variants.map((v) => ({
            weight: v.weight,
            price: v.price,
            salePrice: v.salePrice ?? null,
            stock: v.stock,
          })),
        },
      },
      include: { variants: true },
    });
  });

  return NextResponse.json({ product });
}

// DELETE /api/products/:slug  (admin)
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const current = await prisma.product.findFirst({
    where: { OR: [{ slug: params.slug }, { id: params.slug }] },
    include: { orderItems: { take: 1 } },
  });
  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // If the product appears in orders, soft-delete to preserve history.
  if (current.orderItems.length > 0) {
    await prisma.product.update({
      where: { id: current.id },
      data: { active: false, featured: false },
    });
    return NextResponse.json({ softDeleted: true });
  }

  await prisma.product.delete({ where: { id: current.id } });
  return NextResponse.json({ deleted: true });
}
