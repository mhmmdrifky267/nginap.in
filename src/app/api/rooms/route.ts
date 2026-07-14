import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { rooms } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { roomSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const hotelId = searchParams.get("hotelId");

  const roomList = await db.query.rooms.findMany({
    where: hotelId ? eq(rooms.hotelId, hotelId) : undefined,
    with: { hotel: { columns: { name: true, city: true } } },
    orderBy: [desc(rooms.createdAt)],
  });

  return NextResponse.json({ rooms: roomList });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const [room] = await db.insert(rooms).values(parsed.data).returning();

  return NextResponse.json({ room }, { status: 201 });
}
