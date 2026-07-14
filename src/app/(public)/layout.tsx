// Data hotel & kamar bisa berubah kapan saja lewat panel admin, jadi
// halaman publik ini selalu di-render ulang per request (tidak di-cache statis).
export const dynamic = "force-dynamic";

export default function PublicGroupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
