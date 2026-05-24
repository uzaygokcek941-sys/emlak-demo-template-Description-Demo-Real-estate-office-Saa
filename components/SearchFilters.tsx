"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export function SearchFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  function update(key: string, value: string) {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    start(() => router.push(`/ilanlar?${sp.toString()}`));
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-4 rounded-xl border border-neutral-200 bg-white">
      <select
        value={params.get("listingType") ?? ""}
        onChange={(e) => update("listingType", e.target.value)}
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="">Satılık / Kiralık</option>
        <option value="satilik">Satılık</option>
        <option value="kiralik">Kiralık</option>
      </select>

      <select
        value={params.get("district") ?? ""}
        onChange={(e) => update("district", e.target.value)}
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="">Tüm bölgeler</option>
        <option value="Ataşehir">Ataşehir</option>
        <option value="Kadıköy">Kadıköy</option>
        <option value="Maltepe">Maltepe</option>
        <option value="Üsküdar">Üsküdar</option>
      </select>

      <select
        value={params.get("rooms") ?? ""}
        onChange={(e) => update("rooms", e.target.value)}
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="">Oda sayısı</option>
        <option value="1+1">1+1</option>
        <option value="2+1">2+1</option>
        <option value="3+1">3+1</option>
        <option value="4+1">4+1</option>
        <option value="5+2">5+2</option>
      </select>

      <input
        type="number"
        placeholder="Maks. fiyat (₺)"
        defaultValue={params.get("maxPrice") ?? ""}
        onBlur={(e) => update("maxPrice", e.target.value)}
        className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      />

      {pending && (
        <div className="col-span-full text-xs text-neutral-500">
          Filtreleniyor...
        </div>
      )}
    </div>
  );
}
