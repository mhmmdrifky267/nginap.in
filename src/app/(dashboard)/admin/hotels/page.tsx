import { db } from "@/lib/db";
import { HotelAdminTable } from "@/components/admin/hotel-admin-table";

export default async function AdminHotelsPage() {
  const hotelList = await db.query.hotels.findMany({
    orderBy: (hotels, { desc }) => [desc(hotels.createdAt)],
    with: { rooms: { columns: { id: true } } },
  });

  const serialized = hotelList.map((h) => ({
    id: h.id,
    name: h.name,
    city: h.city,
    address: h.address,
    description: h.description,
    imageUrl: h.imageUrl,
    facilities: JSON.parse(h.facilities || "[]") as string[],
    roomCount: h.rooms.length,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold">Kelola Hotel</h1>
      <p className="mt-1 text-slate-500">Tambah, ubah, atau hapus data hotel.</p>

      <div className="mt-6">
        <HotelAdminTable hotels={serialized} />
      </div>
    </div>
  );
}
