import { NextResponse } from "next/server";
import { eq, like, or, and, desc, SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { hotels } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { hotelSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");
  const q = searchParams.get("q");

  const conditions: SQL[] = [];
  if (city) {
    conditions.push(or(like(hotels.city, `%${city}%`), like(hotels.name, `%${city}%`))!);
  }
  if (q) {
    conditions.push(or(like(hotels.name, `%${q}%`), like(hotels.description, `%${q}%`))!);
  }

  const hotelList = await db.query.hotels.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: {
      rooms: { orderBy: (rooms, { asc }) => [asc(rooms.pricePerNight)], limit: 1 },
    },
    orderBy: [desc(hotels.createdAt)],
  });

  return NextResponse.json({ hotels: hotelList });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = hotelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const { facilities, ...rest } = parsed.data;

  const [hotel] = await db
    .insert(hotels)
    .values({ ...rest, facilities: JSON.stringify(facilities) })
    .returning();

  return NextResponse.json({ hotel }, { status: 201 });
}
