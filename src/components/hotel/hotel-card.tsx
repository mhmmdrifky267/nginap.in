import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type HotelCardProps = {
  hotel: {
    id: string;
    name: string;
    city: string;
    imageUrl: string | null;
    rating: number;
    rooms: { pricePerNight: number }[];
  };
};

export function HotelCard({ hotel }: HotelCardProps) {
  const lowestPrice = hotel.rooms[0]?.pricePerNight;

  return (
    <Link
      href={`/hotels/${hotel.id}`}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {hotel.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hotel.imageUrl}
            alt={hotel.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            Tidak ada gambar
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900">{hotel.name}</h3>
          <div className="flex items-center gap-1 text-xs font-medium text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {hotel.rating.toFixed(1)}
          </div>
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5" /> {hotel.city}
        </p>
        {lowestPrice && (
          <p className="mt-3 text-sm">
            Mulai dari{" "}
            <span className="font-semibold text-slate-900">
              {formatCurrency(lowestPrice)}
            </span>{" "}
            <span className="text-slate-500">/ malam</span>
          </p>
        )}
      </div>
    </Link>
  );
}
