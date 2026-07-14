import { db } from "@/lib/db";
import { BookingList } from "@/components/booking/booking-list";

export default async function AdminBookingsPage() {
  const bookingList = await db.query.bookings.findMany({
    with: { room: { with: { hotel: true } }, user: true },
    orderBy: (bookings, { desc }) => [desc(bookings.createdAt)],
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Kelola Booking</h1>
      <p className="mt-1 text-slate-500">Pantau dan kelola seluruh pemesanan pengguna.</p>

      <div className="mt-6">
        <BookingList
          isAdmin
          bookings={bookingList.map((b) => ({
            id: b.id,
            hotelName: b.room.hotel.name,
            roomName: b.room.name,
            guestName: b.user.name,
            checkIn: b.checkIn.toISOString(),
            checkOut: b.checkOut.toISOString(),
            totalPrice: b.totalPrice,
            status: b.status,
          }))}
        />
      </div>
    </div>
  );
}
