"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { RoomFormModal } from "@/components/admin/room-form-modal";

export type RoomAdminItem = {
  id: string;
  hotelId: string;
  hotelName: string;
  name: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  totalUnits: number;
  imageUrl: string | null;
};

export function RoomAdminTable({
  rooms,
  hotels,
}: {
  rooms: RoomAdminItem[];
  hotels: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoomAdminItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Hapus tipe kamar ini?")) return;
    setDeletingId(id);
    await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    setDeletingId(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Tambah Kamar
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Tipe Kamar</th>
              <th className="px-4 py-3">Hotel</th>
              <th className="px-4 py-3">Harga/malam</th>
              <th className="px-4 py-3">Kapasitas</th>
              <th className="px-4 py-3">Unit</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{room.name}</td>
                <td className="px-4 py-3 text-slate-600">{room.hotelName}</td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(room.pricePerNight)}</td>
                <td className="px-4 py-3 text-slate-600">{room.capacity}</td>
                <td className="px-4 py-3 text-slate-600">{room.totalUnits}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditing(room);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(room.id)}
                      disabled={deletingId === room.id}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rooms.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Belum ada kamar. Tambahkan hotel terlebih dahulu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <RoomFormModal
          room={editing}
          hotels={hotels}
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
