import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const fromAddress = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
const officeName = process.env.NEXT_PUBLIC_OFFICE_NAME ?? "Ataşehir Demo Emlak";
const sitePhone = process.env.NEXT_PUBLIC_OFFICE_PHONE ?? "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const resend = apiKey ? new Resend(apiKey) : null;

export type ListingSummary = {
  id: string;
  title: string;
  district: string;
  neighborhood?: string | null;
  price: string;
  rooms?: string | null;
  sqmNet?: number | null;
  listingType: "satilik" | "kiralik";
  images?: string[] | null;
};

function formatPrice(price: string, type: "satilik" | "kiralik") {
  const n = Number(price);
  const f = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n);
  return type === "kiralik" ? `${f} ₺/ay` : `${f} ₺`;
}

export async function sendWelcomeEmail(params: {
  to: string;
  fullName: string;
  listingTitle?: string;
}) {
  if (!resend) {
    console.log("[email] RESEND_API_KEY tanımlı değil, atlanıyor");
    return { skipped: true };
  }

  const firstName = params.fullName.split(" ")[0];

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, sans-serif; background: #f5f5f5; padding: 20px; margin: 0;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 12px; padding: 32px;">
    <h1 style="color: #1e40af; margin: 0 0 8px;">Merhaba ${firstName} 👋</h1>
    <p style="color: #555; font-size: 16px; line-height: 1.6;">
      ${officeName}'a ulaştığınız için teşekkürler. Bilgi talebiniz danışmanımıza iletildi.
    </p>
    ${
      params.listingTitle
        ? `<div style="background: #f0f7ff; border-left: 4px solid #2563eb; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <div style="color: #666; font-size: 13px;">İlgilendiğiniz ilan:</div>
            <div style="color: #1e3a8a; font-weight: 600; margin-top: 4px;">${params.listingTitle}</div>
          </div>`
        : ""
    }
    <p style="color: #555; font-size: 16px; line-height: 1.6;">
      <strong>Danışmanımız en geç 30 dakika içinde sizinle iletişime geçecek.</strong>
    </p>
    <p style="color: #555; font-size: 14px; line-height: 1.6;">
      Acil durumlar için: <strong>${sitePhone}</strong>
    </p>
    <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
    <p style="color: #999; font-size: 13px;">
      Bu mail otomatik olarak gönderildi. Yanıtlamanız gerekmiyor.<br>
      <a href="${siteUrl}" style="color: #2563eb;">${officeName}</a>
    </p>
  </div>
</body>
</html>`;

  try {
    const result = await resend.emails.send({
      from: `${officeName} <${fromAddress}>`,
      to: params.to,
      subject: `${firstName}, bilgi talebiniz iletildi 👋`,
      html,
    });
    return { skipped: false, id: result.data?.id };
  } catch (err) {
    console.error("[email] welcome gönderim hatası:", err);
    return { skipped: false, error: err };
  }
}

export async function sendMatchEmail(params: {
  to: string;
  fullName: string;
  query: string;
  matches: Array<{ listing: ListingSummary; matchReason: string }>;
}) {
  if (!resend) {
    console.log("[email] RESEND_API_KEY tanımlı değil, atlanıyor");
    return { skipped: true };
  }

  const firstName = params.fullName.split(" ")[0];

  const listingsHtml = params.matches
    .slice(0, 3)
    .map((m) => {
      const l = m.listing;
      const img = l.images?.[0] ?? "";
      return `
      <div style="border: 1px solid #e5e5e5; border-radius: 10px; overflow: hidden; margin-bottom: 16px;">
        ${img ? `<img src="${img}" alt="${l.title}" style="width: 100%; height: 200px; object-fit: cover; display: block;">` : ""}
        <div style="padding: 16px;">
          <div style="color: #666; font-size: 13px;">${l.neighborhood ?? ""}, ${l.district}</div>
          <h3 style="margin: 6px 0; color: #111;">${l.title}</h3>
          <div style="color: #555; font-size: 14px;">${l.rooms ?? ""} · ${l.sqmNet ?? "—"} m²</div>
          <div style="font-weight: 700; font-size: 18px; color: #1e40af; margin: 8px 0;">${formatPrice(l.price, l.listingType)}</div>
          <div style="color: #444; font-size: 14px; font-style: italic; background: #f9fafb; padding: 8px 12px; border-radius: 6px; margin-top: 8px;">
            ${m.matchReason}
          </div>
          <a href="${siteUrl}/ilan/${l.id}" style="display: inline-block; background: #2563eb; color: white; text-decoration: none; padding: 10px 20px; border-radius: 8px; margin-top: 12px; font-weight: 500;">
            Detay Gör →
          </a>
        </div>
      </div>`;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, sans-serif; background: #f5f5f5; padding: 20px; margin: 0;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; padding: 32px;">
    <h1 style="color: #1e40af; margin: 0 0 8px;">${firstName}, size 3 ilan buldum 🏠</h1>
    <p style="color: #555; font-size: 15px; line-height: 1.5;">
      "<em>${params.query}</em>" aramanıza en uygun seçenekler:
    </p>
    <div style="margin-top: 24px;">
      ${listingsHtml}
    </div>
    <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
    <p style="color: #555; font-size: 14px;">
      İncelediğinizde danışmanımızın sizi araması için cevap atın yeter.<br>
      Direkt arama: <strong>${sitePhone}</strong>
    </p>
    <p style="color: #999; font-size: 13px; margin-top: 20px;">
      <a href="${siteUrl}" style="color: #2563eb;">${officeName}</a>
    </p>
  </div>
</body>
</html>`;

  try {
    const result = await resend.emails.send({
      from: `${officeName} <${fromAddress}>`,
      to: params.to,
      subject: `${firstName}, "${params.query}" için 3 ilan seçtim`,
      html,
    });
    return { skipped: false, id: result.data?.id };
  } catch (err) {
    console.error("[email] match gönderim hatası:", err);
    return { skipped: false, error: err };
  }
}

export async function sendFollowUpEmail(params: {
  to: string;
  fullName: string;
  daysSince: number;
}) {
  if (!resend) return { skipped: true };

  const firstName = params.fullName.split(" ")[0];

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, sans-serif; background: #f5f5f5; padding: 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 12px; padding: 32px;">
    <h2 style="color: #1e40af;">${firstName}, hâlâ ev arıyor musunuz?</h2>
    <p style="color: #555; line-height: 1.6;">
      ${params.daysSince} gün önce bizimle iletişime geçmiştiniz. Aradığınız profile uygun
      <strong>yeni ilanlarımız geldi</strong> — bakmak ister misiniz?
    </p>
    <a href="${siteUrl}/ilanlar" style="display: inline-block; background: #2563eb; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; margin: 16px 0; font-weight: 500;">
      Yeni İlanları Gör →
    </a>
    <p style="color: #777; font-size: 14px;">
      Yardıma ihtiyacınız varsa: <strong>${sitePhone}</strong>
    </p>
  </div>
</body>
</html>`;

  try {
    const result = await resend.emails.send({
      from: `${officeName} <${fromAddress}>`,
      to: params.to,
      subject: `${firstName}, yeni ilanlar geldi 🏠`,
      html,
    });
    return { skipped: false, id: result.data?.id };
  } catch (err) {
    console.error("[email] follow-up gönderim hatası:", err);
    return { skipped: false, error: err };
  }
}
