import Link from "next/link";
import { db } from "@/lib/db";
import { HotelCard } from "@/components/hotel/hotel-card";
import { SearchBar } from "@/components/hotel/search-bar";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const hotels = await db.query.hotels.findMany({
    limit: 6,
    orderBy: (hotels, { desc }) => [desc(hotels.rating)],
    with: {
      rooms: { orderBy: (rooms, { asc }) => [asc(rooms.pricePerNight)], limit: 1 },
    },
  });

  return (
    <div>
      <section className="bg-gradient-to-b from-amber-50 to-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Temukan Penginapan Terbaik untuk Liburanmu
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Bandingkan harga, fasilitas, dan lokasi hotel di seluruh Indonesia — pesan
            langsung, tanpa ribet.
          </p>

          <div className="mx-auto mt-8 max-w-3xl">
            <SearchBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Hotel Populer</h2>
          <Link href="/hotels" className="text-sm text-amber-600 hover:underline">
            Lihat semua &rarr;
          </Link>
        </div>

        {hotels.length === 0 ? (
          <p className="text-slate-500">Belum ada hotel tersedia.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
