import Link from "next/link";
import { desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads, listings } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [{ count: totalLeads = 0 } = {}] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads);

  const [{ count: weekLeads = 0 } = {}] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(gte(leads.createdAt, sevenDaysAgo));

  const [{ count: newLeads = 0 } = {}] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(eq(leads.status, "yeni"));

  const [{ count: activeListings = 0 } = {}] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(listings)
    .where(eq(listings.status, "aktif"));

  const recentLeads = await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(8);

  return (
    <div className="container-tight py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Admin Paneli</h1>
        <nav className="flex gap-3 text-sm">
          <Link href="/admin" className="text-brand-600 font-medium">
            Genel
          </Link>
          <Link href="/admin/leads" className="text-neutral-600 hover:text-brand-600">
            Lead&apos;ler
          </Link>
        </nav>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Stat label="Toplam Lead" value={totalLeads} />
        <Stat label="Bu Hafta" value={weekLeads} hot />
        <Stat label="Yeni (atanmamış)" value={newLeads} />
        <Stat label="Aktif İlan" value={activeListings} />
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-3">Son Lead&apos;ler</h2>
        <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3">Ad Soyad</th>
                <th className="px-4 py-3">Telefon</th>
                <th className="px-4 py-3">Kaynak</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {recentLeads.map((l) => (
                <tr key={l.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/admin/leads`}
                      className="hover:text-brand-600"
                    >
                      {l.fullName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{l.phone}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded bg-neutral-100">
                      {l.source}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={l.status} />
                  </td>
                  <td className="px-4 py-3 text-neutral-500">
                    {new Date(l.createdAt).toLocaleDateString("tr-TR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  hot,
}: {
  label: string;
  value: number;
  hot?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        hot ? "border-brand-200 bg-brand-50" : "border-neutral-200 bg-white"
      }`}
    >
      <div className="text-xs uppercase text-neutral-500 tracking-wide">
        {label}
      </div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    yeni: "bg-amber-100 text-amber-800",
    aranildi: "bg-blue-100 text-blue-800",
    gorusme: "bg-indigo-100 text-indigo-800",
    teklif: "bg-purple-100 text-purple-800",
    kapandi: "bg-emerald-100 text-emerald-800",
    kaybedildi: "bg-neutral-200 text-neutral-600",
  };
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded ${map[status] ?? "bg-neutral-100"}`}
    >
      {status}
    </span>
  );
}
