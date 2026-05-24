import { and, eq, lte, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { listings } from "@/lib/schema";
import { ListingCard } from "@/components/ListingCard";
import { SearchFilters } from "@/components/SearchFilters";

export const dynamic = "force-dynamic";

type SP = {
  listingType?: string;
  district?: string;
  rooms?: string;
  maxPrice?: string;
};

export default async function IlanlarPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const conditions = [eq(listings.status, "aktif")];

  if (sp.listingType === "satilik" || sp.listingType === "kiralik") {
    conditions.push(eq(listings.listingType, sp.listingType));
  }
  if (sp.district) conditions.push(eq(listings.district, sp.district));
  if (sp.rooms) conditions.push(like(listings.rooms, `${sp.rooms}%`));
  if (sp.maxPrice && !isNaN(Number(sp.maxPrice))) {
    conditions.push(lte(listings.price, sp.maxPrice));
  }

  const results = await db
    .select()
    .from(listings)
    .where(and(...conditions))
    .limit(60);

  return (
    <div className="container-tight py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">İlanlar</h1>
        <p className="text-sm text-neutral-600 mt-1">
          {results.length} ilan listeleniyor
        </p>
      </div>

      <SearchFilters />

      {results.length === 0 ? (
        <div className="mt-10 text-center py-20 rounded-xl border border-dashed border-neutral-300">
          <div className="text-neutral-500">
            Bu kriterlere uygun ilan bulunamadı.
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
