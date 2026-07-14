"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Hotel, LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <Hotel className="h-6 w-6 text-amber-600" />
          <span>Nginap.in</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link href="/hotels" className="hidden text-slate-600 hover:text-slate-900 sm:block">
            Cari Hotel
          </Link>

          {status === "loading" ? null : session ? (
            <>
              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1 text-slate-600 hover:text-slate-900 sm:flex"
                >
                  <ShieldCheck className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="flex items-center gap-1 text-slate-600 hover:text-slate-900"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-slate-900">
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-amber-600 px-3 py-1.5 font-medium text-white hover:bg-amber-700"
              >
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
