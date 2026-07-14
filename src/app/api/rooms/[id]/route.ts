import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { rooms } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { roomSchema } from "@/lib/validations";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const room = await db.query.rooms.findFirst({
    where: eq(rooms.id, id),
    with: { hotel: true },
  });

  if (!room) {
    return NextResponse.json({ error: "Kamar tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ room });
}

export async function PUT(req: Request, { params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const [room] = await db
    .update(rooms)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(rooms.id, id))
    .returning();

  return NextResponse.json({ room });
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const { id } = await params;
  await db.delete(rooms).where(eq(rooms.id, id));
  return NextResponse.json({ success: true });
}
