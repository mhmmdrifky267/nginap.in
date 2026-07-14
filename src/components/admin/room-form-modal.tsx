"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoomAdminItem } from "@/components/admin/room-admin-table";

export function RoomFormModal({
  room,
  hotels,
  onClose,
  onSaved,
}: {
  room: RoomAdminItem | null;
  hotels: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [hotelId, setHotelId] = useState(room?.hotelId ?? hotels[0]?.id ?? "");
  const [name, setName] = useState(room?.name ?? "");
  const [description, setDescription] = useState(room?.description ?? "");
  const [pricePerNight, setPricePerNight] = useState(room?.pricePerNight ?? 0);
  const [capacity, setCapacity] = useState(room?.capacity ?? 2);
  const [totalUnits, setTotalUnits] = useState(room?.totalUnits ?? 1);
  const [imageUrl, setImageUrl] = useState(room?.imageUrl ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = { hotelId, name, description, pricePerNight, capacity, totalUnits, imageUrl };

    const res = await fetch(room ? `/api/rooms/${room.id}` : "/api/rooms", {
      method: room ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error || "Gagal menyimpan kamar");
      return;
    }
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{room ? "Edit Kamar" : "Tambah Kamar"}</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="hotelId">Hotel</Label>
            <select
              id="hotelId"
              value={hotelId}
              onChange={(e) => setHotelId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
              required
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="name">Nama Tipe Kamar</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="price">Harga/malam</Label>
              <Input
                id="price"
                type="number"
                min={0}
                value={pricePerNight}
                onChange={(e) => setPricePerNight(Number(e.target.value))}
                required
              />
            </div>
            <div>
              <Label htmlFor="capacity">Kapasitas</Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                required
              />
            </div>
            <div>
              <Label htmlFor="units">Jumlah Unit</Label>
              <Input
                id="units"
                type="number"
                min={1}
                value={totalUnits}
                onChange={(e) => setTotalUnits(Number(e.target.value))}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="imageUrl">URL Gambar</Label>
            <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </div>

          <FieldError message={error} />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" isLoading={loading}>
              Simpan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
