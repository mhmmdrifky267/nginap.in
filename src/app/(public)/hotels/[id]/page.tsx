import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { MapPin, Star, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { hotels } from "@/lib/db/schema";
import { formatCurrency } from "@/lib/utils";
import { BookingForm } from "@/components/booking/booking-form";

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const hotel = await db.query.hotels.findFirst({
    where: eq(hotels.id, id),
    with: {
      rooms: true,
      reviews: {
        with: { user: { columns: { name: true } } },
        orderBy: (reviews, { desc }) => [desc(reviews.createdAt)],
      },
    },
  });

  if (!hotel) notFound();

  hotel.rooms.sort((a, b) => a.pricePerNight - b.pricePerNight);

  const facilities: string[] = JSON.parse(hotel.facilities || "[]");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 aspect-[16/6] w-full overflow-hidden rounded-xl bg-slate-100">
        {hotel.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hotel.imageUrl} alt={hotel.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            Tidak ada gambar
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-2xl font-bold">{hotel.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-slate-500">
            <MapPin className="h-4 w-4" /> {hotel.address}, {hotel.city}
          </p>
          <div className="mt-2 flex items-center gap-1 text-amber-600">
            <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
            <span className="font-medium">{hotel.rating.toFixed(1)}</span>
            <span className="text-sm text-slate-500">({hotel.reviews.length} ulasan)</span>
          </div>

          <p className="mt-4 leading-relaxed text-slate-700">{hotel.description}</p>

          {facilities.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2 font-semibold">Fasilitas</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {facilities.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <h2 className="mb-3 font-semibold">Pilihan Kamar</h2>
            <div className="space-y-3">
              {hotel.rooms.map((room) => (
                <div
                  key={room.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium">{room.name}</p>
                    <p className="text-sm text-slate-500">{room.description}</p>
                    <p className="text-xs text-slate-400">Kapasitas {room.capacity} tamu</p>
                  </div>
                  <p className="text-right font-semibold text-slate-900">
                    {formatCurrency(room.pricePerNight)}
                    <span className="block text-xs font-normal text-slate-500">/ malam</span>
                  </p>
                </div>
              ))}
              {hotel.rooms.length === 0 && (
                <p className="text-sm text-slate-500">Belum ada kamar tersedia untuk hotel ini.</p>
              )}
            </div>
          </div>

          {hotel.reviews.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-3 font-semibold">Ulasan Tamu</h2>
              <div className="space-y-3">
                {hotel.reviews.map((review) => (
                  <div key={review.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{review.user.name}</p>
                      <div className="flex items-center gap-1 text-xs text-amber-600">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {review.rating}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <BookingForm rooms={hotel.rooms} />
        </div>
      </div>
    </div>
  );
}
