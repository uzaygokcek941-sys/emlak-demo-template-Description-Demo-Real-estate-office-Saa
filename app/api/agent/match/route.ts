import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { listings } from "@/lib/schema";
import { sendMatchEmail } from "@/lib/email";

const PROPERTY_MATCHER_PROMPT = `Sen bir emlak asistanısın. Müşteri doğal dille ne aradığını söyleyecek. Senin işin:

1. İsteğini yapılandırılmış filtrelere çevir
2. Aşağıdaki ilanlardan en fazla 5 ilan seç (en uygun olandan başlayarak)
3. Her eşleşme için 1 cümle "neden uygun" açıklaması yaz (Türkçe, doğal)

Öncelik sırası:
- listingType (satılık/kiralık) zorunlu eşleşme
- district zorunlu (listede yoksa en yakını)
- budget %10 esneklik, "üstünde" diye belirt
- oda ±1 esneklik
- m² ±%20

Bilgi eksikse missingInfo doldur, matches boş bırak.
Uygun ilan yoksa missingInfo'ya öneri yaz, matches boş.
matchScore: 0.0 - 1.0 arası, ne kadar uygunsa o kadar yüksek.

ÖNEMLİ: Çıktın SADECE geçerli JSON olmalı, markdown veya açıklama EKLEME.`;

const MatchInput = z.object({
  query: z.string().min(2),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  fullName: z.string().optional(),
});

const MatchResponse = z.object({
  filters: z.record(z.any()).optional(),
  matches: z
    .array(
      z.object({
        listingId: z.string(),
        matchReason: z.string(),
        matchScore: z.number().min(0).max(1).optional(),
      })
    )
    .default([]),
  missingInfo: z.array(z.string()).default([]),
});

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    filters: {
      type: SchemaType.OBJECT,
      properties: {
        listingType: { type: SchemaType.STRING, nullable: true },
        district: { type: SchemaType.STRING, nullable: true },
        propertyType: { type: SchemaType.STRING, nullable: true },
        budgetMin: { type: SchemaType.NUMBER, nullable: true },
        budgetMax: { type: SchemaType.NUMBER, nullable: true },
        rooms: { type: SchemaType.STRING, nullable: true },
        sqmMin: { type: SchemaType.NUMBER, nullable: true },
      },
    },
    matches: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          listingId: { type: SchemaType.STRING },
          matchReason: { type: SchemaType.STRING },
          matchScore: { type: SchemaType.NUMBER },
        },
        required: ["listingId", "matchReason"],
      },
    },
    missingInfo: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
  },
  required: ["matches", "missingInfo"],
};

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz JSON" }, { status: 400 });
  }

  const parsed = MatchInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "query gerekli", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!process.env.GOOGLE_API_KEY) {
    return NextResponse.json(
      { error: "GOOGLE_API_KEY tanımlı değil (https://aistudio.google.com/apikey)" },
      { status: 500 }
    );
  }

  const availableListings = await db
    .select({
      id: listings.id,
      title: listings.title,
      district: listings.district,
      neighborhood: listings.neighborhood,
      price: listings.price,
      rooms: listings.rooms,
      sqm: listings.sqm,
      listingType: listings.listingType,
      propertyType: listings.propertyType,
    })
    .from(listings)
    .where(eq(listings.status, "aktif"))
    .limit(50);

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-flash-lite-latest",
    systemInstruction: PROPERTY_MATCHER_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema,
      temperature: 0.3,
    },
  });

  const result = await model.generateContent(
    `Müşteri sorusu: "${parsed.data.query}"\n\nMevcut ilanlar:\n${JSON.stringify(
      availableListings,
      null,
      2
    )}`
  );

  const rawText = result.response.text();

  let validated;
  try {
    const obj = JSON.parse(rawText);
    validated = MatchResponse.parse(obj);
  } catch (err) {
    console.error("[Gemini match] parse hatası:", err, rawText);
    return NextResponse.json(
      { error: "AI cevabı işlenemedi", matches: [], missingInfo: [] },
      { status: 500 }
    );
  }

  const enriched = await Promise.all(
    validated.matches.map(async (m) => {
      const [full] = await db
        .select()
        .from(listings)
        .where(eq(listings.id, m.listingId));
      return { ...m, listing: full };
    })
  );

  const webhookUrl = process.env.N8N_WEBHOOK_MATCH_WHATSAPP;
  if (webhookUrl && parsed.data.phone && enriched.length > 0) {
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: parsed.data.phone,
        query: parsed.data.query,
        matches: enriched,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      }),
    }).catch((err) => console.error("[match webhook] hata:", err));
  }

  // Email yollama — email verildiyse ve eşleşme varsa
  if (parsed.data.email && parsed.data.fullName && enriched.length > 0) {
    sendMatchEmail({
      to: parsed.data.email,
      fullName: parsed.data.fullName,
      query: parsed.data.query,
      matches: enriched
        .filter((m) => m.listing)
        .map((m) => ({
          listing: {
            id: m.listing!.id,
            title: m.listing!.title,
            district: m.listing!.district,
            neighborhood: m.listing!.neighborhood,
            price: m.listing!.price,
            rooms: m.listing!.rooms,
            sqmNet: m.listing!.sqmNet,
            listingType: m.listing!.listingType,
            images: m.listing!.images,
          },
          matchReason: m.matchReason,
        })),
    }).catch((err) => console.error("[email match] hata:", err));
  }

  return NextResponse.json({
    filters: validated.filters ?? {},
    matches: enriched,
    missingInfo: validated.missingInfo,
  });
}
