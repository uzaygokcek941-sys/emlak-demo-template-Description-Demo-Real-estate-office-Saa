import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads, listings } from "@/lib/schema";
import { sendWelcomeEmail } from "@/lib/email";

const LeadInput = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email().optional(),
  notes: z.string().optional(),
  sourceListingId: z.string().uuid().optional(),
  source: z
    .enum(["form", "whatsapp", "instagram", "telefon", "referans", "ilan"])
    .default("form"),
});

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+9${digits}`;
  if (digits.length === 10) return `+90${digits}`;
  return `+${digits}`;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz JSON" }, { status: 400 });
  }

  const parsed = LeadInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Geçersiz veri", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const phone = normalizePhone(parsed.data.phone);

  const [created] = await db
    .insert(leads)
    .values({
      fullName: parsed.data.fullName,
      phone,
      email: parsed.data.email ?? null,
      notes: parsed.data.notes ?? null,
      source: parsed.data.source,
      sourceListingId: parsed.data.sourceListingId ?? null,
      status: "yeni",
    })
    .returning({ id: leads.id });

  // Welcome email — fire-and-forget (email varsa)
  if (parsed.data.email) {
    let listingTitle: string | undefined;
    if (parsed.data.sourceListingId) {
      const [listing] = await db
        .select({ title: listings.title })
        .from(listings)
        .where(eq(listings.id, parsed.data.sourceListingId));
      listingTitle = listing?.title;
    }

    sendWelcomeEmail({
      to: parsed.data.email,
      fullName: parsed.data.fullName,
      listingTitle,
    }).catch((err) => console.error("[email welcome] hata:", err));
  }

  // n8n webhook — fire-and-forget
  const webhookUrl = process.env.N8N_WEBHOOK_LEAD;
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: created.id,
        fullName: parsed.data.fullName,
        phone,
        email: parsed.data.email,
        notes: parsed.data.notes,
        source: parsed.data.source,
        sourceListingId: parsed.data.sourceListingId,
        brokerWhatsapp: process.env.BROKER_WHATSAPP,
      }),
    }).catch((err) => console.error("[n8n webhook] hata:", err));
  }

  return NextResponse.json({ ok: true, id: created.id });
}
