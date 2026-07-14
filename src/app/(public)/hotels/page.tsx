import { or, like, and, desc, SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { hotels } from "@/lib/db/schema";
import { HotelCard } from "@/components/hotel/hotel-card";
import { SearchBar } from "@/components/hotel/search-bar";

type SearchParams = Promise<{ city?: string; q?: string }>;

export default async function HotelsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { city, q } = await searchParams;

  const conditions: SQL[] = [];
  if (city) {
    conditions.push(or(like(hotels.city, `%${city}%`), like(hotels.name, `%${city}%`))!);
  }
  if (q) {
    conditions.push(like(hotels.name, `%${q}%`));
  }

  const hotelList = await db.query.hotels.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: { rooms: { orderBy: (rooms, { asc }) => [asc(rooms.pricePerNight)], limit: 1 } },
    orderBy: [desc(hotels.createdAt)],
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Cari Penginapan</h1>
      <div className="mb-8 max-w-2xl">
        <SearchBar />
      </div>

      <p className="mb-4 text-sm text-slate-500">{hotelList.length} hotel ditemukan</p>

      {hotelList.length === 0 ? (
        <p className="text-slate-500">
          Tidak ada hotel yang cocok dengan pencarianmu. Coba kata kunci lain.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {hotelList.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      )}
    </div>
  );
}
