import Link from "next/link";
import { LayoutDashboard, Hotel, BedDouble, ClipboardList } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const links = [
    { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
    { href: "/admin/hotels", label: "Kelola Hotel", icon: Hotel },
    { href: "/admin/rooms", label: "Kelola Kamar", icon: BedDouble },
    { href: "/admin/bookings", label: "Kelola Booking", icon: ClipboardList },
  ];

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-10">
      <aside className="hidden w-52 shrink-0 sm:block">
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
