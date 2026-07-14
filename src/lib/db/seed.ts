import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users, hotels, rooms } from "@/lib/db/schema";

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const [admin] = await db
    .insert(users)
    .values({
      name: "Admin Nginap",
      email: "admin@nginap.in",
      password: adminPassword,
      role: "ADMIN",
    })
    .onConflictDoNothing({ target: users.email })
    .returning();

  const [user] = await db
    .insert(users)
    .values({
      name: "Budi Santoso",
      email: "user@nginap.in",
      password: userPassword,
      role: "USER",
      phone: "081234567890",
    })
    .onConflictDoNothing({ target: users.email })
    .returning();

  const hotelsData = [
    {
      name: "Grand Banjar Hotel",
      description:
        "Hotel bintang 4 di pusat kota Banjarmasin dengan pemandangan sungai Martapura, cocok untuk wisata maupun bisnis.",
      address: "Jl. Lambung Mangkurat No. 12",
      city: "Banjarmasin",
      imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
      facilities: ["WiFi Gratis", "Kolam Renang", "Sarapan Gratis", "Parkir", "AC"],
      rating: 4.6,
      rooms: [
        { name: "Deluxe Room", description: "Kamar nyaman untuk 2 orang dengan city view", pricePerNight: 450000, capacity: 2, totalUnits: 5 },
        { name: "Suite Room", description: "Kamar luas dengan ruang tamu terpisah", pricePerNight: 850000, capacity: 3, totalUnits: 2 },
      ],
    },
    {
      name: "Kalimantan Riverside Inn",
      description: "Penginapan tepi sungai dengan suasana tenang, cocok untuk keluarga dan pasangan.",
      address: "Jl. Pierre Tendean No. 8",
      city: "Banjarbaru",
      imageUrl: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
      facilities: ["WiFi Gratis", "Parkir", "Restoran", "AC"],
      rating: 4.3,
      rooms: [
        { name: "Standard Room", description: "Kamar sederhana dan bersih untuk 2 orang", pricePerNight: 280000, capacity: 2, totalUnits: 8 },
        { name: "Family Room", description: "Kamar besar untuk keluarga hingga 4 orang", pricePerNight: 520000, capacity: 4, totalUnits: 3 },
      ],
    },
    {
      name: "Borneo Heritage Hotel",
      description: "Hotel bergaya tradisional Kalimantan dengan pelayanan ramah dan lokasi strategis dekat pusat perbelanjaan.",
      address: "Jl. Ahmad Yani Km 5",
      city: "Banjarmasin",
      imageUrl: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800",
      facilities: ["WiFi Gratis", "Kolam Renang", "Gym", "Sarapan Gratis", "Parkir"],
      rating: 4.8,
      rooms: [
        { name: "Superior Room", description: "Kamar modern dengan fasilitas lengkap", pricePerNight: 550000, capacity: 2, totalUnits: 6 },
        { name: "Executive Suite", description: "Suite mewah dengan akses lounge eksekutif", pricePerNight: 1200000, capacity: 2, totalUnits: 2 },
      ],
    },
  ];

  for (const h of hotelsData) {
    const { rooms: roomsData, facilities, ...hotelData } = h;
    const [hotel] = await db
      .insert(hotels)
      .values({ ...hotelData, facilities: JSON.stringify(facilities) })
      .returning();

    for (const room of roomsData) {
      await db.insert(rooms).values({ ...room, hotelId: hotel.id });
    }
  }

  console.log("Seed selesai.");
  console.log(`Admin: ${admin?.email ?? "admin@nginap.in"} / admin123`);
  console.log(`User:  ${user?.email ?? "user@nginap.in"} / user123`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
