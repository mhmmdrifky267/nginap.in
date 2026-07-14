import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { auth } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };
type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";

export async function GET(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { id } = await params;
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
    with: { room: { with: { hotel: true } }, user: true },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }

  if (session.user.role !== "ADMIN" && booking.userId !== session.user.id) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  return NextResponse.json({ booking });
}

// PATCH: user membatalkan booking miliknya, atau admin mengubah status
export async function PATCH(req: Request, { params }: Params) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status } = body as { status: BookingStatus };

  const existing = await db.query.bookings.findFirst({ where: eq(bookings.id, id) });
  if (!existing) {
    return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
  }

  const isOwner = existing.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isAdmin && !(isOwner && status === "CANCELLED")) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const [booking] = await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning();

  return NextResponse.json({ booking });
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const { id } = await params;
  await db.delete(bookings).where(eq(bookings.id, id));
  return NextResponse.json({ success: true });
}
