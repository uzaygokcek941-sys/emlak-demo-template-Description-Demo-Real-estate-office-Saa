import Link from "next/link";
import type { Listing } from "@/lib/schema";

function formatPrice(price: string, listingType: "satilik" | "kiralik") {
  const n = Number(price);
  const formatted = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n);
  return listingType === "kiralik" ? `${formatted} ₺/ay` : `${formatted} ₺`;
}

export function ListingCard({ listing }: { listing: Listing }) {
  const img = listing.images?.[0];
  const badgeColor =
    listing.listingType === "satilik"
      ? "bg-brand-600 text-white"
      : "bg-emerald-600 text-white";

  return (
    <Link
      href={`/ilan/${listing.id}`}
      className="group block rounded-xl overflow-hidden border border-neutral-200 bg-white hover:shadow-lg transition"
    >
      <div className="aspect-[4/3] bg-neutral-100 relative overflow-hidden">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-400">
            Foto yok
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`text-xs px-2 py-1 rounded ${badgeColor}`}>
            {listing.listingType === "satilik" ? "Satılık" : "Kiralık"}
          </span>
          <span className="text-xs px-2 py-1 rounded bg-white/90 text-neutral-700">
            {listing.refNo}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="text-xs text-neutral-500 mb-1">
          {listing.neighborhood ? `${listing.neighborhood}, ` : ""}
          {listing.district}
        </div>
        <h3 className="font-semibold text-neutral-900 line-clamp-2 group-hover:text-brand-600 transition">
          {listing.title}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm text-neutral-600">
            {listing.rooms ?? "—"} · {listing.sqmNet ?? listing.sqm ?? "—"} m²
            {listing.floor ? ` · ${listing.floor}. kat` : ""}
          </div>
        </div>
        <div className="mt-2 font-bold text-lg text-neutral-900">
          {formatPrice(listing.price, listing.listingType)}
        </div>
      </div>
    </Link>
  );
}
