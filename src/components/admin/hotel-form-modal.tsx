"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HotelAdminItem } from "@/components/admin/hotel-admin-table";

export function HotelFormModal({
  hotel,
  onClose,
  onSaved,
}: {
  hotel: HotelAdminItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(hotel?.name ?? "");
  const [city, setCity] = useState(hotel?.city ?? "");
  const [address, setAddress] = useState(hotel?.address ?? "");
  const [description, setDescription] = useState(hotel?.description ?? "");
  const [imageUrl, setImageUrl] = useState(hotel?.imageUrl ?? "");
  const [facilities, setFacilities] = useState(hotel?.facilities.join(", ") ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name,
      city,
      address,
      description,
      imageUrl,
      facilities: facilities
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
    };

    const res = await fetch(hotel ? `/api/hotels/${hotel.id}` : "/api/hotels", {
      method: hotel ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (!res.ok) {
      const json = await res.json();
      setError(json.error || "Gagal menyimpan hotel");
      return;
    }
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{hotel ? "Edit Hotel" : "Tambah Hotel"}</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="name">Nama Hotel</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="city">Kota</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="imageUrl">URL Gambar</Label>
              <Input
                id="imageUrl"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <Label htmlFor="address">Alamat</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="facilities">Fasilitas (pisahkan dengan koma)</Label>
            <Input
              id="facilities"
              value={facilities}
              onChange={(e) => setFacilities(e.target.value)}
              placeholder="WiFi, Kolam Renang, Parkir"
            />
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
