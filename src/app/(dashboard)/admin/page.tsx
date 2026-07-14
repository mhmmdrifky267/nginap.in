import { eq, inArray, count, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import { hotels, rooms, bookings, users } from "@/lib/db/schema";
import { formatCurrency } from "@/lib/utils";
import { Hotel, BedDouble, ClipboardList, Users, Wallet } from "lucide-react";

export default async function AdminOverviewPage() {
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

  const cards = [
    { label: "Total Hotel", value: hotelCount.value, icon: Hotel },
    { label: "Total Kamar", value: roomCount.value, icon: BedDouble },
    { label: "Total Booking", value: bookingCount.value, icon: ClipboardList },
    { label: "Total Pengguna", value: userCount.value, icon: Users },
    {
      label: "Total Pendapatan",
      value: formatCurrency(Number(revenue.value ?? 0)),
      icon: Wallet,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard Admin</h1>
      <p className="mt-1 text-slate-500">Ringkasan performa aplikasi booking hotel.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="text-lg font-bold">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
