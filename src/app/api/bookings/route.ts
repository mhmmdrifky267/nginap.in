import { NextResponse } from "next/server";
import { and, eq, lt, gt, inArray, count, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, rooms } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { bookingSchema } from "@/lib/validations";
import { calculateNights } from "@/lib/utils";

// GET: admin melihat semua booking, user hanya melihat booking miliknya
export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const bookingList = await db.query.bookings.findMany({
    where: session.user.role === "ADMIN" ? undefined : eq(bookings.userId, session.user.id),
    with: {
      room: { with: { hotel: { columns: { name: true, city: true } } } },
      user: { columns: { name: true, email: true } },
    },
    orderBy: [desc(bookings.createdAt)],
  });

  return NextResponse.json({ bookings: bookingList });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const { roomId, checkIn, checkOut, guests, notes } = parsed.data;

  const room = await db.query.rooms.findFirst({ where: eq(rooms.id, roomId) });
  if (!room) {
    return NextResponse.json({ error: "Kamar tidak ditemukan" }, { status: 404 });
  }

  if (guests > room.capacity) {
    return NextResponse.json(
      { error: `Kapasitas kamar maksimal ${room.capacity} tamu` },
      { status: 400 }
    );
  }

  // Cek ketersediaan: hitung booking aktif yang tanggalnya overlap
  const [{ value: overlapping }] = await db
    .select({ value: count() })
    .from(bookings)
    .where(
      and(
        eq(bookings.roomId, roomId),
        inArray(bookings.status, ["PENDING", "CONFIRMED"]),
        lt(bookings.checkIn, new Date(checkOut)),
        gt(bookings.checkOut, new Date(checkIn))
      )
    );

  if (overlapping >= room.totalUnits) {
    return NextResponse.json(
      { error: "Kamar tidak tersedia pada tanggal yang dipilih" },
      { status: 409 }
    );
  }

  const nights = calculateNights(checkIn, checkOut);
  const totalPrice = nights * room.pricePerNight;

  const [booking] = await db
    .insert(bookings)
    .values({
      userId: session.user.id,
      roomId,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      guests,
      notes,
      totalPrice,
      status: "CONFIRMED",
    })
    .returning();

  return NextResponse.json({ booking }, { status: 201 });
}
