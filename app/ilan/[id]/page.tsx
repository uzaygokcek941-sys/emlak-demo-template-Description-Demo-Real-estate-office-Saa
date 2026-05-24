import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { listings, brokers } from "@/lib/schema";
import { LeadForm } from "@/components/LeadForm";

function formatPrice(price: string, listingType: "satilik" | "kiralik") {
  const n = Number(price);
  const formatted = new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  }).format(n);
  return listingType === "kiralik" ? `${formatted} ₺/ay` : `${formatted} ₺`;
}

export default async function IlanDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [listing] = await db.select().from(listings).where(eq(listings.id, id));
  if (!listing) notFound();

  const broker = listing.brokerUserId
    ? (
        await db
          .select()
          .from(brokers)
          .where(eq(brokers.userId, listing.brokerUserId))
      )[0]
    : null;

  return (
    <div className="container-tight py-8">
      {/* Photo gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-8">
        <div className="md:col-span-2 aspect-[4/3] rounded-xl overflow-hidden bg-neutral-100">
          {listing.images?.[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="grid grid-rows-2 gap-2">
          {listing.images?.slice(1, 3).map((img, i) => (
            <div
              key={i}
              className="aspect-[4/3] rounded-xl overflow-hidden bg-neutral-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2">
          <div className="flex gap-2 mb-3">
            <span
              className={`text-xs px-2 py-1 rounded ${
                listing.listingType === "satilik"
                  ? "bg-brand-600 text-white"
                  : "bg-emerald-600 text-white"
              }`}
            >
              {listing.listingType === "satilik" ? "Satılık" : "Kiralık"}
            </span>
            <span className="text-xs px-2 py-1 rounded bg-neutral-100 text-neutral-700">
              {listing.refNo}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">{listing.title}</h1>
          <div className="mt-2 text-neutral-600">
            {listing.neighborhood ? `${listing.neighborhood}, ` : ""}
            {listing.district} / {listing.city}
          </div>
          <div className="mt-4 text-3xl font-bold text-brand-700">
            {formatPrice(listing.price, listing.listingType)}
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <Detail k="Oda" v={listing.rooms} />
            <Detail k="Brüt" v={listing.sqm ? `${listing.sqm} m²` : null} />
            <Detail k="Net" v={listing.sqmNet ? `${listing.sqmNet} m²` : null} />
            <Detail k="Kat" v={listing.floor} />
            <Detail
              k="Bina yaşı"
              v={listing.buildingAge ? `${listing.buildingAge}` : null}
            />
            <Detail k="Isıtma" v={listing.heating} />
            <Detail k="Otopark" v={listing.parking ? "Var" : "Yok"} />
            <Detail k="Eşyalı" v={listing.furnished ? "Evet" : "Hayır"} />
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-2">Açıklama</h2>
            <p className="text-neutral-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {broker && (
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <div className="flex items-center gap-3">
                {broker.avatarUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={broker.avatarUrl}
                    alt={broker.fullName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <div className="font-semibold">{broker.fullName}</div>
                  <div className="text-sm text-neutral-600">Danışman</div>
                </div>
              </div>
              <a
                href={`tel:${broker.phone}`}
                className="mt-4 block text-center bg-brand-600 hover:bg-brand-700 text-white font-medium px-4 py-2.5 rounded-lg transition"
              >
                {broker.phone}
              </a>
              <a
                href={`https://wa.me/${broker.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Merhaba, ${listing.refNo} numaralı ilanınız hakkında bilgi alabilir miyim?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block text-center bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2.5 rounded-lg transition"
              >
                WhatsApp ile Yaz
              </a>
            </div>
          )}

          <LeadForm listingId={listing.id} variant="card" />
        </div>
      </div>
    </div>
  );
}

function Detail({ k, v }: { k: string; v: string | null | undefined }) {
  return (
    <div className="rounded-lg border border-neutral-200 px-3 py-2 bg-white">
      <div className="text-xs text-neutral-500">{k}</div>
      <div className="font-medium">{v ?? "—"}</div>
    </div>
  );
}
