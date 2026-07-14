import { NextResponse } from "next/server";
import { eq, inArray, count, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import { hotels, rooms, bookings, users } from "@/lib/db/schema";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const [[hotelCount], [roomCount], [bookingCount], [userCount], [revenue]] = await Promise.all([
    db.select({ value: count() }).from(hotels),
    db.select({ value: count() }).from(rooms),
    db.select({ value: count() }).from(bookings),
    db.select({ value: count() }).from(users).where(eq(users.role, "USER")),
    db
      .select({ value: sum(bookings.totalPrice) })
      .from(bookings)
      .where(inArray(bookings.status, ["CONFIRMED", "COMPLETED"])),
  ]);

  return NextResponse.json({
    totalHotels: hotelCount.value,
    totalRooms: roomCount.value,
    totalBookings: bookingCount.value,
    totalUsers: userCount.value,
    totalRevenue: Number(revenue.value ?? 0),
  });
}
