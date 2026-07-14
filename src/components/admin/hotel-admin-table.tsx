"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HotelFormModal } from "@/components/admin/hotel-form-modal";

export type HotelAdminItem = {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  imageUrl: string | null;
  facilities: string[];
  roomCount: number;
};

export function HotelAdminTable({ hotels }: { hotels: HotelAdminItem[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HotelAdminItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(hotel: HotelAdminItem) {
    setEditing(hotel);
    setModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus hotel ini? Semua kamar terkait juga akan terhapus.")) return;
    setDeletingId(id);
    await fetch(`/api/hotels/${id}`, { method: "DELETE" });
    setDeletingId(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Tambah Hotel
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Kota</th>
              <th className="px-4 py-3">Jumlah Kamar</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {hotels.map((hotel) => (
              <tr key={hotel.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{hotel.name}</td>
                <td className="px-4 py-3 text-slate-600">{hotel.city}</td>
                <td className="px-4 py-3 text-slate-600">{hotel.roomCount}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => openEdit(hotel)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(hotel.id)}
                      disabled={deletingId === hotel.id}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {hotels.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                  Belum ada hotel.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <HotelFormModal
          hotel={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
