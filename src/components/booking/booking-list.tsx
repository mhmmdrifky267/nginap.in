"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type BookingItem = {
  id: string;
  hotelName: string;
  roomName: string;
  guestName?: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  CONFIRMED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
  COMPLETED: "bg-slate-100 text-slate-700",
};

const statusLabel: Record<string, string> = {
  PENDING: "Menunggu",
  CONFIRMED: "Terkonfirmasi",
  CANCELLED: "Dibatalkan",
  COMPLETED: "Selesai",
};

export function BookingList({
  bookings,
  canCancelOnly = false,
  isAdmin = false,
}: {
  bookings: BookingItem[];
  canCancelOnly?: boolean;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setLoadingId(id);
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoadingId(null);
    router.refresh();
  }

  if (bookings.length === 0) {
    return <p className="text-sm text-slate-500">Belum ada data booking.</p>;
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <div
          key={b.id}
          className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-medium">{b.hotelName}</p>
            <p className="text-sm text-slate-500">
              {b.roomName} · {formatDate(b.checkIn)} — {formatDate(b.checkOut)}
            </p>
            {b.guestName && <p className="text-xs text-slate-400">Tamu: {b.guestName}</p>}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(b.totalPrice)}</p>
              <span className={`rounded-full px-2 py-0.5 text-xs ${statusStyles[b.status]}`}>
                {statusLabel[b.status]}
              </span>
            </div>

            {canCancelOnly && (b.status === "PENDING" || b.status === "CONFIRMED") && (
              <Button
                variant="ghost"
                isLoading={loadingId === b.id}
                onClick={() => updateStatus(b.id, "CANCELLED")}
              >
                Batalkan
              </Button>
            )}

            {isAdmin && b.status !== "CANCELLED" && b.status !== "COMPLETED" && (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  isLoading={loadingId === b.id}
                  onClick={() => updateStatus(b.id, "COMPLETED")}
                >
                  Selesai
                </Button>
                <Button
                  variant="danger"
                  isLoading={loadingId === b.id}
                  onClick={() => updateStatus(b.id, "CANCELLED")}
                >
                  Batalkan
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
