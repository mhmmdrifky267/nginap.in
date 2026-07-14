import Link from "next/link";
import { eq, inArray, and, count } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { formatCurrency } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const recentBookings = await db.query.bookings.findMany({
    where: eq(bookings.userId, userId),
    with: { room: { with: { hotel: true } } },
    orderBy: (bookings, { desc }) => [desc(bookings.createdAt)],
    limit: 3,
  });

  const [{ value: activeCount }] = await db
    .select({ value: count() })
    .from(bookings)
    .where(and(eq(bookings.userId, userId), inArray(bookings.status, ["PENDING", "CONFIRMED"])));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">Halo, {session!.user.name} 👋</h1>
      <p className="mt-1 text-slate-500">Kelola pemesanan penginapanmu di sini.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Booking Aktif</p>
          <p className="text-2xl font-bold">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Total Booking</p>
          <p className="text-2xl font-bold">{recentBookings.length > 0 ? "Lihat semua" : 0}</p>
        </div>
        <Link
          href="/hotels"
          className="flex items-center justify-center rounded-xl bg-amber-600 p-4 text-center font-medium text-white hover:bg-amber-700"
        >
          + Booking Baru
        </Link>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-semibold">Booking Terbaru</h2>
        <Link href="/dashboard/bookings" className="text-sm text-amber-600 hover:underline">
          Lihat semua &rarr;
        </Link>
      </div>

      <div className="mt-3 space-y-3">
        {recentBookings.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada booking. Yuk cari hotel!</p>
        ) : (
          recentBookings.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-medium">{b.room.hotel.name}</p>
                <p className="text-sm text-slate-500">
                  {b.room.name} · {new Date(b.checkIn).toLocaleDateString("id-ID")} —{" "}
                  {new Date(b.checkOut).toLocaleDateString("id-ID")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(b.totalPrice)}</p>
                <span className="text-xs text-slate-500">{b.status}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
