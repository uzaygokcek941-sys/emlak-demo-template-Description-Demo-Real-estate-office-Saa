"use client";

import { useState } from "react";

type Status = "idle" | "submitting" | "ok" | "error";

export function LeadForm({
  listingId,
  variant = "inline",
}: {
  listingId?: string;
  variant?: "card" | "inline";
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    const form = new FormData(e.currentTarget);

    const payload = {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: form.get("email") ? String(form.get("email")) : undefined,
      notes: form.get("notes") ? String(form.get("notes")) : undefined,
      sourceListingId: listingId,
      source: listingId ? "ilan" : "form",
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Form gönderilemedi");
      }
      setStatus("ok");
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Bilinmeyen hata");
    }
  }

  const wrapper =
    variant === "card"
      ? "rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
      : "";

  if (status === "ok") {
    return (
      <div className={wrapper}>
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-6 text-emerald-900">
          <div className="font-semibold">✅ Mesajınız iletildi.</div>
          <p className="text-sm mt-1">
            Danışmanımız en kısa sürede sizinle iletişime geçecek.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={wrapper}>
      <h3 className="text-lg font-semibold mb-1">Bilgi almak ister misiniz?</h3>
      <p className="text-sm text-neutral-600 mb-4">
        Formu doldurun, danışmanımız sizi arasın.
      </p>

      <div className="space-y-3">
        <input
          name="fullName"
          required
          minLength={2}
          placeholder="Ad Soyad"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none focus:border-brand-600"
        />
        <input
          name="phone"
          required
          type="tel"
          placeholder="Telefon (örn. 0532 111 22 33)"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none focus:border-brand-600"
        />
        <input
          name="email"
          type="email"
          placeholder="E-posta (opsiyonel)"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none focus:border-brand-600"
        />
        <textarea
          name="notes"
          rows={3}
          placeholder="Notunuz (opsiyonel)"
          className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none focus:border-brand-600"
        />
      </div>

      {status === "error" && (
        <div className="mt-3 text-sm text-red-700 bg-red-50 rounded p-2">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-4 w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-medium px-4 py-3 rounded-lg transition"
      >
        {status === "submitting" ? "Gönderiliyor..." : "Bilgi İste"}
      </button>

      <p className="text-xs text-neutral-500 mt-3">
        Gönderdiğinizde KVKK aydınlatma metnini kabul etmiş sayılırsınız.
      </p>
    </form>
  );
}
