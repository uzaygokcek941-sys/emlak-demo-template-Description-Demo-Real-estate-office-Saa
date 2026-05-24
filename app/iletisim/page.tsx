import { LeadForm } from "@/components/LeadForm";

const phone = process.env.NEXT_PUBLIC_OFFICE_PHONE ?? "+90 216 555 00 00";
const wa = process.env.NEXT_PUBLIC_OFFICE_WHATSAPP ?? "905551234567";
const address =
  process.env.NEXT_PUBLIC_OFFICE_ADDRESS ??
  "Barbaros Mah. Demo Sk. No:1 Ataşehir/İstanbul";
const ig = process.env.NEXT_PUBLIC_OFFICE_INSTAGRAM ?? "@atasehir_demo_emlak";

export default function IletisimPage() {
  return (
    <div className="container-tight py-10">
      <h1 className="text-3xl font-bold">İletişim</h1>
      <p className="text-neutral-600 mt-1">
        Sorularınız için bize ulaşın. Hafta içi 09:00-19:00 arası açığız.
      </p>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <div className="space-y-4">
            <Row label="Adres" value={address} />
            <Row label="Telefon" value={phone} />
            <Row label="WhatsApp" value={`+${wa}`} />
            <Row label="Instagram" value={ig} />
          </div>

          <div className="mt-6 flex gap-3">
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="bg-brand-600 text-white px-5 py-2.5 rounded-lg hover:bg-brand-700 transition"
            >
              Ara
            </a>
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-500 text-white px-5 py-2.5 rounded-lg hover:bg-green-600 transition"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <LeadForm variant="card" />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-neutral-500">
        {label}
      </div>
      <div className="font-medium text-neutral-900 mt-0.5">{value}</div>
    </div>
  );
}
