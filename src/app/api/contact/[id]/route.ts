import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

// PATCH /api/contact/:id  (admin) — toggle read state
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { read?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    /* empty body → default toggle to read */
  }

  const existing = await prisma.contactMessage.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const message = await prisma.contactMessage.update({
    where: { id: params.id },
    data: { read: typeof body.read === "boolean" ? body.read : !existing.read },
  });
  return NextResponse.json({ message });
}

// DELETE /api/contact/:id  (admin)
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await prisma.contactMessage.delete({ where: { id: params.id } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
