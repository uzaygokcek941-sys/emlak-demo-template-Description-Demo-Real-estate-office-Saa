import { NextRequest, NextResponse } from "next/server";
import { and, eq, lte, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { listings } from "@/lib/schema";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const conditions = [eq(listings.status, "aktif")];

  const listingType = sp.get("listingType");
  if (listingType === "satilik" || listingType === "kiralik") {
    conditions.push(eq(listings.listingType, listingType));
  }

  const district = sp.get("district");
  if (district) conditions.push(eq(listings.district, district));

  const rooms = sp.get("rooms");
  if (rooms) conditions.push(like(listings.rooms, `${rooms}%`));

  const maxPrice = sp.get("maxPrice");
  if (maxPrice && !isNaN(Number(maxPrice))) {
    conditions.push(lte(listings.price, maxPrice));
  }

  const page = Math.max(1, Number(sp.get("page") ?? "1"));
  const limit = Math.min(50, Number(sp.get("limit") ?? "20"));

  const items = await db
    .select()
    .from(listings)
    .where(and(...conditions))
    .limit(limit)
    .offset((page - 1) * limit);

  return NextResponse.json({ items, page, limit });
}
