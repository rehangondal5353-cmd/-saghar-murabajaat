import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { productSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

// GET /api/products?featured=true&category=muraba&search=amla
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const featured = searchParams.get("featured");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const includeInactive = searchParams.get("all") === "true";

  // Only authenticated admins may list inactive products.
  let allowInactive = false;
  if (includeInactive) {
    const session = await getServerSession(authOptions);
    allowInactive = Boolean(session?.user);
  }

  const products = await prisma.product.findMany({
    where: {
      ...(allowInactive ? {} : { active: true }),
      ...(featured === "true" ? { featured: true } : {}),
      ...(category && category !== "all" ? { category } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { variants: { orderBy: { price: "asc" } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ products });
}

// POST /api/products  (admin only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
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

  const exists = await prisma.product.findUnique({ where: { slug } });
  if (exists) {
    return NextResponse.json(
      { error: "A product with this slug already exists" },
      { status: 409 }
    );
  }

  const product = await prisma.product.create({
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

  return NextResponse.json({ product }, { status: 201 });
}
