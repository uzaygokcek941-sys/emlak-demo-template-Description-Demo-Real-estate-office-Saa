# Emlak Demo — Template

> Cold outreach'ta paylaşılan generic demo. Tek instance, 15 fake ilan, 3 broker, 12 lead, AI match endpoint.

## Hızlı Başlangıç

### 1. Bağımlılıklar
```powershell
cd "C:\Users\EGE\Desktop\demolar\02-emlak-ofisi\template-demo"
pnpm install
# veya: npm install
```

### 2. Postgres DB
İki seçenek:

**A) Supabase (önerilen, free tier yeterli):**
1. https://supabase.com → New project
2. Settings → Database → Connection string → "Transaction" (port 6543) kopyala
3. `.env.local` oluştur (`.env.example`'dan kopyala) → `DATABASE_URL` yapıştır

**B) Lokal Postgres (Docker):**
```powershell
docker run --name emlak-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
```

### 3. Gemini API (ÜCRETSİZ — 1500 istek/gün)
1. https://aistudio.google.com/apikey → "Create API key" (Google hesabı yeterli, kredi kartı YOK)
2. `.env.local` → `GOOGLE_API_KEY=AIzaSy...`

**Neden Gemini?**
- 1500 istek/gün ücretsiz (Gemini 2.0 Flash) — demo trafiği için fazlasıyla yeter
- Türkçe kalitesi yüksek
- Native JSON mode (structured output)

**Alternatif: Groq** (daha hızlı, ~30 RPM ücretsiz)
- https://console.groq.com/keys
- Kullanmak için `app/api/agent/match/route.ts`'yi Groq SDK ile değiştir (sonra eklenecek)

### 4. Schema push + Seed
```powershell
pnpm db:push    # tabloları oluştur
pnpm seed       # 15 ilan + 3 broker + 12 lead ekle
```

### 5. Çalıştır
```powershell
pnpm dev        # http://localhost:3000
```

## Sayfalar

| URL | Ne |
|-----|----|
| `/` | Landing — hero + 6 featured ilan + FAQ |
| `/ilanlar` | Tüm aktif ilanlar + filtre (bölge, oda, fiyat) |
| `/ilan/[id]` | İlan detay + galeri + broker kartı + lead form |
| `/iletisim` | Adres + telefon + WhatsApp + generic form |
| `/admin` | Dashboard (admin guard: Basic Auth) |
| `/admin/leads` | Lead tablosu + status |

## API Endpoints

| Endpoint | Ne |
|----------|-----|
| `POST /api/leads` | Yeni lead → DB + n8n webhook fire-and-forget |
| `GET /api/listings?listingType=&district=&rooms=&maxPrice=` | Filtreli ilan listesi |
| `POST /api/agent/match` | `{ query, phone? }` → Claude Sonnet 4.6 ile eşleştirme |

## AI Match Test
```powershell
curl -X POST http://localhost:3000/api/agent/match `
  -H "Content-Type: application/json" `
  -d '{\"query\": \"Ataşehir 3+1 satılık 6M altı\"}'
```

Beklenen: 1-3 ilan eşleşmesi, `matches[].matchReason` dolu, `missingInfo` boş.

## Admin Login

- URL: `/admin`
- Basic Auth prompt → kullanıcı adı: **boş bırak**, şifre: `.env`'deki `ADMIN_PASSWORD` (default: `demo123`)
- 8 saatlik cookie ile oturum açık kalır

## Vercel Deploy

```powershell
pnpm dlx vercel
# veya Vercel dashboard → GitHub repo import
```

**Environment vars Vercel'da:**
- `DATABASE_URL`
- `GOOGLE_API_KEY`
- `NEXT_PUBLIC_OFFICE_*` (ofis bilgileri)
- `BROKER_WHATSAPP`
- `ADMIN_PASSWORD`
- `N8N_WEBHOOK_*` (opsiyonel)

Custom domain: `demo-emlak.uzaygokcek.com` → Vercel'da domain ekle, DNS CNAME yap.

## Kişiselleştirilmiş Demo Hazırlama

Warm lead için `kisisellestirilmis-demo/playbook.md`'ye bak.

**Kısa özet:**
1. Repo fork et: `demo-{ofis-slug}` klasörü
2. `.env.local`:
   - `NEXT_PUBLIC_OFFICE_NAME="Ahmet Emlak"`
   - `NEXT_PUBLIC_OFFICE_PHONE`, `WHATSAPP`, `ADDRESS` güncelle
   - `BROKER_WHATSAPP` → ofisin gerçek numarası
3. `lib/seed-data.ts` → ilanları onların bölgesinden override
4. Vercel'da yeni proje + subdomain (`ahmet-emlak.uzaygokcek.com`)
5. Süre: 30-45 dk

## Sonraki Aşamalar (Build Sırası)

- [x] Scaffold (bu repo)
- [ ] Supabase project + DB push + seed (5 dk)
- [ ] Anthropic key + AI match test (5 dk)
- [ ] Vercel deploy + custom domain (15 dk)
- [ ] WhatsApp Business Cloud test numarası (1 saat)
- [ ] n8n workflow: lead → broker alarm (2 saat)
- [ ] n8n workflow: AI match → müşteri WhatsApp (2 saat)
- [ ] İlk cold mail testleri (10 lead'lik pilot)

## Bilinen Eksikler / TODO

- [ ] Fotoğraf upload (Vercel Blob) — şu an Unsplash URL hardcoded
- [ ] İlan ekleme/düzenleme admin formu — şu an seed'den çalışıyor
- [ ] Broker yönetimi UI
- [ ] Lead detay sayfası + interaction log
- [ ] Pagination (50 ilan limit'i var)
- [ ] Görsel galeri lightbox
- [ ] Mapbox harita gösterimi
