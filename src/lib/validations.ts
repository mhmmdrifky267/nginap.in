import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  phone: z.string().optional(),
});

export const hotelSchema = z.object({
  name: z.string().min(2, "Nama hotel wajib diisi"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  address: z.string().min(5, "Alamat wajib diisi"),
  city: z.string().min(2, "Kota wajib diisi"),
  imageUrl: z.string().url("URL gambar tidak valid").optional().or(z.literal("")),
  facilities: z.array(z.string()).default([]),
});

export const roomSchema = z.object({
  hotelId: z.string().min(1, "Hotel wajib dipilih"),
  name: z.string().min(2, "Nama tipe kamar wajib diisi"),
  description: z.string().min(5, "Deskripsi wajib diisi"),
  pricePerNight: z.coerce.number().positive("Harga harus lebih dari 0"),
  capacity: z.coerce.number().int().min(1, "Kapasitas minimal 1"),
  totalUnits: z.coerce.number().int().min(1, "Jumlah unit minimal 1"),
  imageUrl: z.string().url("URL gambar tidak valid").optional().or(z.literal("")),
});

export const bookingSchema = z
  .object({
    roomId: z.string().min(1, "Kamar wajib dipilih"),
    checkIn: z.string().min(1, "Tanggal check-in wajib diisi"),
    checkOut: z.string().min(1, "Tanggal check-out wajib diisi"),
    guests: z.coerce.number().int().min(1, "Jumlah tamu minimal 1"),
    notes: z.string().optional(),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: "Tanggal check-out harus setelah check-in",
    path: ["checkOut"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type HotelInput = z.infer<typeof hotelSchema>;
export type RoomInput = z.infer<typeof roomSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
