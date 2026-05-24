import Link from "next/link";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { listings } from "@/lib/schema";
import { ListingCard } from "@/components/ListingCard";

export const revalidate = 60;

const officeName = process.env.NEXT_PUBLIC_OFFICE_NAME ?? "Ataşehir Demo Emlak";

export default async function HomePage() {
  const featured = await db
    .select()
    .from(listings)
    .where(and(eq(listings.isFeatured, true), eq(listings.status, "aktif")))
    .limit(6);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 text-white">
        <div className="container-tight py-20 sm:py-28">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              {officeName} — Ataşehir &amp; Kadıköy
            </h1>
            <p className="mt-4 text-lg text-brand-50">
              10 yılı aşkın tecrübe, 500+ başarılı satış. Hayalinizdeki ev, 30
              saniyede karşınızda.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/ilanlar"
                className="bg-white text-brand-700 font-semibold px-6 py-3 rounded-lg hover:bg-brand-50 transition"
              >
                İlanları İncele →
              </Link>
              <a
                href={`https://wa.me/${process.env.NEXT_PUBLIC_OFFICE_WHATSAPP ?? "905551234567"}?text=${encodeURIComponent("Merhaba, ev arıyorum")}`}
                className="bg-green-500 text-white font-semibold px-6 py-3 rounded-lg hover:bg-green-600 transition flex items-center gap-2"
              >
                WhatsApp&apos;tan Ara
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="container-tight py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Öne Çıkan İlanlar</h2>
            <p className="text-sm text-neutral-600 mt-1">
              En çok ilgi gören güncel ilanlarımız
            </p>
          </div>
          <Link
            href="/ilanlar"
            className="text-sm text-brand-600 hover:text-brand-700"
          >
            Tümünü gör →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* Why us */}
      <section className="bg-neutral-50 border-y border-neutral-200">
        <div className="container-tight py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              t: "Anında WhatsApp Yanıt",
              d: "Mesai dışı bile, AI asistanımız sorularınızı 5 saniyede yanıtlıyor, danışmanımıza alarm gidiyor.",
            },
            {
              t: "Bölge Uzmanlığı",
              d: "Ataşehir ve Kadıköy'de 10+ yıl. Her sokağı, her sitenin gerçek değerini biliyoruz.",
            },
            {
              t: "Şeffaf Süreç",
              d: "Komisyon, ekspertiz, tapu — her adımı yazılı ve net. Sürpriz yok.",
            },
          ].map((x) => (
            <div key={x.t}>
              <div className="text-brand-600 text-2xl">●</div>
              <h3 className="mt-2 font-semibold text-lg">{x.t}</h3>
              <p className="mt-1 text-sm text-neutral-600">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container-tight py-16">
        <h2 className="text-2xl font-bold mb-6">Sık Sorulanlar</h2>
        <div className="space-y-3">
          {[
            {
              q: "Komisyon oranınız ne kadar?",
              a: "Satışta toplam bedelin %2'si + KDV, kiralamada 1 aylık kira bedeli + KDV. Sözleşmede yazılı, sürpriz olmaz.",
            },
            {
              q: "Süreç nasıl işliyor?",
              a: "1) Bilgi formu / WhatsApp 2) Danışman görüşmesi 3) İlan gezisi 4) Teklif / pazarlık 5) Tapu süreci. Ortalama 2-4 hafta.",
            },
            {
              q: "Hangi bölgelerde hizmet veriyorsunuz?",
              a: "Ana bölgemiz Ataşehir ve Kadıköy. Üsküdar, Maltepe için de portföyümüz var.",
            },
          ].map((x) => (
            <details
              key={x.q}
              className="rounded-lg border border-neutral-200 bg-white p-4"
            >
              <summary className="font-medium cursor-pointer">{x.q}</summary>
              <p className="mt-2 text-sm text-neutral-600">{x.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
