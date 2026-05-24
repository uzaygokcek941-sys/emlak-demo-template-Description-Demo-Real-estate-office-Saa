import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const all = await db.select().from(leads).orderBy(desc(leads.createdAt));

  return (
    <div className="container-tight py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Lead Yönetimi</h1>
          <p className="text-sm text-neutral-600 mt-1">
            {all.length} lead listelendi
          </p>
        </div>
        <Link
          href="/admin"
          className="text-sm text-neutral-600 hover:text-brand-600"
        >
          ← Geri
        </Link>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              <th className="px-4 py-3">Ad</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Bölge</th>
              <th className="px-4 py-3">Bütçe</th>
              <th className="px-4 py-3">Notlar</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3">Tarih</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {all.map((l) => (
              <tr key={l.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3 font-medium">{l.fullName}</td>
                <td className="px-4 py-3 text-neutral-700">
                  <a
                    href={`tel:${l.phone}`}
                    className="hover:text-brand-600"
                  >
                    {l.phone}
                  </a>
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {l.district ?? "—"}
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {l.budgetMax
                    ? `${Number(l.budgetMax).toLocaleString("tr-TR")} ₺`
                    : "—"}
                </td>
                <td className="px-4 py-3 text-neutral-600 max-w-xs truncate">
                  {l.notes ?? "—"}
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
