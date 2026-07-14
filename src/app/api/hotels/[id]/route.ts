import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { hotels } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { hotelSchema } from "@/lib/validations";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const hotel = await db.query.hotels.findFirst({
    where: eq(hotels.id, id),
    with: {
      rooms: true,
      reviews: {
        with: { user: { columns: { name: true } } },
        orderBy: (reviews, { desc }) => [desc(reviews.createdAt)],
      },
    },
  });

  if (!hotel) {
    return NextResponse.json({ error: "Hotel tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ hotel });
}

export async function PUT(req: Request, { params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const { id } = await params;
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
    .update(hotels)
    .set({ ...rest, facilities: JSON.stringify(facilities), updatedAt: new Date() })
    .where(eq(hotels.id, id))
    .returning();

  return NextResponse.json({ hotel });
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const { id } = await params;
  await db.delete(hotels).where(eq(hotels.id, id));

  return NextResponse.json({ success: true });
}
