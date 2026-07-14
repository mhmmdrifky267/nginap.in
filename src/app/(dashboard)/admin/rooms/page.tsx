import { db } from "@/lib/db";
import { RoomAdminTable } from "@/components/admin/room-admin-table";

export default async function AdminRoomsPage() {
  const [roomList, hotelList] = await Promise.all([
    db.query.rooms.findMany({
      orderBy: (rooms, { desc }) => [desc(rooms.createdAt)],
      with: { hotel: { columns: { name: true } } },
    }),
    db.query.hotels.findMany({
      columns: { id: true, name: true },
      orderBy: (hotels, { asc }) => [asc(hotels.name)],
    }),
  ]);

  const serialized = roomList.map((r) => ({
    id: r.id,
    hotelId: r.hotelId,
    hotelName: r.hotel.name,
    name: r.name,
    description: r.description,
    pricePerNight: r.pricePerNight,
    capacity: r.capacity,
    totalUnits: r.totalUnits,
    imageUrl: r.imageUrl,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold">Kelola Kamar</h1>
      <p className="mt-1 text-slate-500">Tambah, ubah, atau hapus tipe kamar di setiap hotel.</p>

      <div className="mt-6">
        <RoomAdminTable rooms={serialized} hotels={hotelList} />
      </div>
    </div>
  );
}
