"use client";

import { useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Label, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatCurrency, calculateNights } from "@/lib/utils";

type Room = {
  id: string;
  name: string;
  pricePerNight: number;
  capacity: number;
};

export function BookingForm({ rooms }: { rooms: Room[] }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === roomId);
  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : 0;
  const total = useMemo(
    () => (selectedRoom && nights > 0 ? selectedRoom.pricePerNight * nights : 0),
    [selectedRoom, nights]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!session) {
      router.push("/login");
      return;
    }

    if (!checkIn || !checkOut) {
      setError("Pilih tanggal check-in dan check-out");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, checkIn, checkOut, guests }),
    });
    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error || "Gagal membuat booking");
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/dashboard/bookings"), 1200);
  }

  if (rooms.length === 0) return null;

  return (
    <form
      onSubmit={handleSubmit}
      className="sticky top-20 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h3 className="font-semibold">Pesan Sekarang</h3>

      <div>
        <Label htmlFor="room">Tipe Kamar</Label>
        <select
          id="room"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        >
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} — {formatCurrency(room.pricePerNight)}/malam
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="checkIn">Check-in</Label>
          <Input
            id="checkIn"
            type="date"
            value={checkIn}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setCheckIn(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="checkOut">Check-out</Label>
          <Input
            id="checkOut"
            type="date"
            value={checkOut}
            min={checkIn || new Date().toISOString().split("T")[0]}
            onChange={(e) => setCheckOut(e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="guests">Jumlah Tamu</Label>
        <Input
          id="guests"
          type="number"
          min={1}
          max={selectedRoom?.capacity ?? 10}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
        />
      </div>

      {nights > 0 && (
        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>{nights} malam</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-600">Booking berhasil! Mengalihkan...</p>}

      <Button type="submit" isLoading={loading} className="w-full">
        {session ? "Pesan Sekarang" : "Masuk untuk Memesan"}
      </Button>
    </form>
  );
}
