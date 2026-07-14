import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookings } from "@/lib/db/schema";
import { BookingList } from "@/components/booking/booking-list";

export default async function MyBookingsPage() {
  const session = await auth();
  const userId = session!.user.id;

  const bookingList = await db.query.bookings.findMany({
    where: eq(bookings.userId, userId),
    with: { room: { with: { hotel: true } } },
    orderBy: (bookings, { desc }) => [desc(bookings.createdAt)],
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold">Booking Saya</h1>
      <p className="mt-1 text-slate-500">Riwayat dan status pemesanan penginapanmu.</p>

      <div className="mt-6">
        <BookingList
          bookings={bookingList.map((b) => ({
            id: b.id,
            hotelName: b.room.hotel.name,
            roomName: b.room.name,
            checkIn: b.checkIn.toISOString(),
            checkOut: b.checkOut.toISOString(),
            totalPrice: b.totalPrice,
            status: b.status,
          }))}
          canCancelOnly
        />
      </div>
    </div>
  );
}
