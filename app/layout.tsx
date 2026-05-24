import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const officeName = process.env.NEXT_PUBLIC_OFFICE_NAME ?? "Ataşehir Demo Emlak";
const phone = process.env.NEXT_PUBLIC_OFFICE_PHONE ?? "+90 216 555 00 00";

export const metadata: Metadata = {
  title: `${officeName} — Ataşehir & Kadıköy Emlak`,
  description:
    "Ataşehir ve Kadıköy bölgesinde 10 yılı aşkın tecrübe. AI destekli ilan eşleştirme, WhatsApp anında yanıt.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-neutral-200 bg-white sticky top-0 z-30">
          <nav className="container-tight flex items-center justify-between h-16">
            <Link href="/" className="font-semibold text-lg tracking-tight">
              {officeName}
            </Link>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/ilanlar" className="hover:text-brand-600 transition">
                İlanlar
              </Link>
              <Link href="/iletisim" className="hover:text-brand-600 transition">
                İletişim
              </Link>
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="hidden sm:inline-block bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition"
              >
                {phone}
              </a>
            </div>
          </nav>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-neutral-200 bg-neutral-50 mt-16">
          <div className="container-tight py-10 text-sm text-neutral-600 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <div className="font-semibold text-neutral-900">{officeName}</div>
              <div className="mt-2">
                {process.env.NEXT_PUBLIC_OFFICE_ADDRESS}
              </div>
            </div>
            <div>
              <div className="font-semibold text-neutral-900">İletişim</div>
              <div className="mt-2">{phone}</div>
              <div>{process.env.NEXT_PUBLIC_OFFICE_INSTAGRAM}</div>
            </div>
            <div className="text-xs text-neutral-500 sm:text-right">
              © {new Date().getFullYear()} {officeName}. Tüm hakları saklıdır.
              <div className="mt-1">Demo amaçlı — gerçek ilan değildir.</div>
            </div>
          </div>
        </footer>

        <WhatsAppButton />
      </body>
    </html>
  );
}
