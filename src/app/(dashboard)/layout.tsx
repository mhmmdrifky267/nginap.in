// Semua halaman di bawah /dashboard dan /admin menampilkan data yang bisa
// berubah kapan saja (booking baru, hotel diedit, dll), jadi tidak boleh
// di-cache sebagai halaman statis saat build.
export const dynamic = "force-dynamic";

export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
