# Nginap.in — Sistem Booking Hotel & Penginapan

Aplikasi web booking hotel/penginapan yang dibangun untuk memenuhi tugas UAS
Pemrograman Web 2. Mendukung autentikasi (Admin & User), manajemen data hotel
dan kamar (CRUD), pencarian, serta pemesanan kamar dengan validasi ketersediaan
otomatis (anti double-booking).

## Tech Stack

| Kebutuhan          | Teknologi                                      |
| ------------------ | ----------------------------------------------- |
| Framework          | Next.js 16 (App Router) + TypeScript            |
| Package manager    | pnpm                                             |
| Styling            | Tailwind CSS                                     |
| Database ORM       | Drizzle ORM                                      |
| Database           | PostgreSQL — [Neon](https://neon.tech) (serverless, gratis) |
| Autentikasi        | NextAuth.js (Auth.js v5) — Credentials + JWT     |
| Validasi           | Zod + React Hook Form                            |
| Ikon               | lucide-react                                     |

> **Kenapa Neon?** Neon adalah PostgreSQL serverless gratis yang kompatibel
> penuh dengan Vercel — cocok untuk deploy online (poin bonus Live
> Deployment) karena tidak butuh server database terpisah yang harus
> dinyalakan manual.

## Fitur

### Untuk Pengunjung / User
- Registrasi & login (email + password, hash bcrypt)
- Mencari hotel berdasarkan kota / nama
- Melihat detail hotel: fasilitas, daftar tipe kamar, ulasan
- Memesan kamar dengan kalkulasi harga otomatis (harga × jumlah malam)
- Sistem mencegah double-booking (cek ketersediaan unit kamar per tanggal)
- Melihat riwayat booking & membatalkan booking miliknya

### Untuk Admin
- Dashboard ringkasan (total hotel, kamar, booking, pengguna, pendapatan)
- CRUD data hotel (nama, alamat, kota, deskripsi, fasilitas, gambar)
- CRUD tipe kamar (harga/malam, kapasitas, jumlah unit)
- Melihat & mengelola seluruh booking pengguna (tandai selesai / batalkan)

### Keamanan
- Password di-hash dengan bcrypt (tidak pernah disimpan plaintext)
- Validasi input di client (React Hook Form + Zod) dan di server (Zod ulang
  di setiap API route — tidak percaya begitu saja pada input client)
- Proteksi route berbasis role lewat middleware (`/admin/*` hanya ADMIN,
  `/dashboard/*` harus login)
- Setiap API route memeriksa sesi & role sebelum mengubah data (tidak
  mengandalkan UI saja)

## Menjalankan di Lokal

### 1. Buat database gratis di Neon

1. Daftar/login di https://neon.tech (bisa pakai akun GitHub)
2. Klik **New Project**, beri nama bebas (mis. `nginap-in`), pilih region
   terdekat (mis. Singapore)
3. Setelah project dibuat, buka tab **Connection Details** / **Dashboard**,
   pastikan opsi **Pooled connection** aktif, lalu salin **connection
   string**-nya (formatnya seperti
   `postgresql://user:password@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`)

### 2. Setup project

```bash
# Install dependencies
pnpm install

# Salin file environment
cp .env.example .env
```

Buka `.env`, lalu:
- Tempel connection string Neon ke `DATABASE_URL`
- Ganti `AUTH_SECRET` dengan string acak (generate: `openssl rand -base64 32`)

```bash
# Buat seluruh tabel di database Neon
pnpm db:push

# Isi data awal (akun demo + 3 hotel contoh)
pnpm db:seed

# Jalankan aplikasi
pnpm dev
```

Buka http://localhost:3000

> Tidak perlu install PostgreSQL apapun di komputer — semua data tersimpan
> di server Neon secara online, jadi `pnpm db:push` dan `pnpm db:seed` akan
> langsung membuat tabel & data di sana.

**Akun demo setelah seeding:**
| Role  | Email             | Password |
| ----- | ----------------- | -------- |
| Admin | admin@nginap.in   | admin123 |
| User  | user@nginap.in    | user123  |

## Struktur Folder

```
hotel-booking/
├── src/
│   ├── app/
│   │   ├── (auth)/              # Halaman login & register
│   │   ├── (public)/            # Halaman publik: daftar & detail hotel
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/       # Area user: overview & riwayat booking
│   │   │   └── admin/           # Area admin: kelola hotel/kamar/booking
│   │   ├── api/                 # Route handlers (REST API)
│   │   │   ├── auth/[...nextauth]/
│   │   │   ├── register/
│   │   │   ├── hotels/[id]/
│   │   │   ├── rooms/[id]/
│   │   │   ├── bookings/[id]/
│   │   │   └── admin/stats/
│   │   ├── layout.tsx
│   │   └── page.tsx             # Homepage
│   ├── components/
│   │   ├── ui/                  # Button, Input, dll (reusable)
│   │   ├── layout/               # Navbar, SessionProvider
│   │   ├── hotel/                # Kartu hotel, search bar
│   │   ├── booking/               # Form booking, daftar booking
│   │   └── admin/                 # Tabel & modal CRUD admin
│   ├── lib/
│   │   ├── db/
│   │   │   ├── schema.ts         # Skema tabel Drizzle
│   │   │   ├── index.ts          # Instance koneksi database
│   │   │   └── seed.ts           # Script data awal
│   │   ├── auth.ts                # Konfigurasi NextAuth (Node runtime)
│   │   ├── auth.config.ts         # Konfigurasi auth aman-Edge (middleware)
│   │   ├── validations.ts         # Skema Zod
│   │   └── utils.ts               # Helper format currency, tanggal, dll
│   ├── middleware.ts              # Proteksi route berbasis role
│   └── types/next-auth.d.ts       # Augmentasi tipe session NextAuth
├── drizzle.config.ts
├── .env.example
└── package.json
```

## Skema Database (ERD Ringkas)

```
User (1) ──< (N) Booking >── (N) Room ──< (N) belongs to (1) Hotel
User (1) ──< (N) Review  >── (N) Hotel
```

- **User**: id, name, email (unik), password (hash), role (ADMIN/USER), phone
- **Hotel**: id, name, description, address, city, imageUrl, facilities (JSON), rating
- **Room**: id, hotelId (FK), name, description, pricePerNight, capacity, totalUnits
- **Booking**: id, userId (FK), roomId (FK), checkIn, checkOut, guests, totalPrice, status
- **Review**: id, userId (FK), hotelId (FK), rating, comment

Diagram lengkap & rasional desain ada di dokumen **PRD** (`PRD-Nginap.in.pdf`).

## Deployment (Bonus)

Karena database sudah pakai Neon (PostgreSQL serverless), deploy ke
**Vercel** tinggal beberapa langkah — tidak perlu ganti kode sama sekali:

1. Push project ini ke repository GitHub
2. Buka https://vercel.com → **Add New Project** → import repo GitHub tadi
3. Vercel akan otomatis mendeteksi Next.js. Sebelum deploy, buka bagian
   **Environment Variables** dan isi:
   - `DATABASE_URL` — connection string Neon yang sama seperti di `.env` lokal
   - `AUTH_SECRET` — generate baru khusus produksi: `openssl rand -base64 32`
   - `NEXTAUTH_URL` — akan otomatis terisi domain Vercel setelah deploy
     pertama (mis. `https://nama-project.vercel.app`); update lalu redeploy
4. Klik **Deploy**
5. Setelah live, jalankan seed data produksi dari komputer lokal (arahkan
   `.env` ke `DATABASE_URL` Neon yang sama) dengan `pnpm db:seed`, atau buat
   akun admin manual lewat halaman register lalu ubah role-nya langsung di
   Neon SQL Editor:
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'emailkamu@contoh.com';
   ```

Karena database yang dipakai untuk development lokal dan produksi adalah
Neon yang sama (cloud), datanya otomatis konsisten — tidak ada proses
migrasi database terpisah.

## Integrasi API Eksternal (Opsional)

Aplikasi ini **tidak wajib** menggunakan API eksternal — semua fitur inti
(auth, CRUD, booking) berjalan mandiri. Untuk nilai tambah, bisa ditambahkan:

- **Payment gateway** — [Midtrans Sandbox](https://midtrans.com) untuk
  simulasi pembayaran booking
- **Peta lokasi hotel** — Leaflet + OpenStreetMap (gratis, tanpa API key)
  memakai kolom `latitude`/`longitude` yang sudah tersedia di skema `Hotel`
- **Notifikasi email** — [Resend](https://resend.com) untuk mengirim email
  konfirmasi setelah booking berhasil

## Catatan Penggunaan AI

Proyek ini dikembangkan dengan bantuan Claude (Anthropic) untuk mempercepat
penulisan boilerplate kode (skema database, route API, komponen UI). Seluruh
logika bisnis (validasi ketersediaan kamar, alur autentikasi, arsitektur
folder) telah ditinjau, diuji ulang (build & jalur booking end-to-end
diverifikasi berhasil), dan dipahami oleh pengembang sebelum dikumpulkan,
sesuai ketentuan UAS.
#   n g i n a p . i n  
 