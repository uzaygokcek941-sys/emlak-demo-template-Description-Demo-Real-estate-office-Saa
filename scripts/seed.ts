import { db } from "../lib/db";
import { brokers, leads, listings } from "../lib/schema";
import { seedBrokers, seedLeads, seedListings } from "../lib/seed-data";

async function main() {
  console.log("🧹 Mevcut veriyi temizliyorum...");
  await db.delete(leads);
  await db.delete(listings);
  await db.delete(brokers);

  console.log(`👥 ${seedBrokers.length} broker ekleniyor...`);
  await db.insert(brokers).values(seedBrokers);

  console.log(`🏠 ${seedListings.length} ilan ekleniyor...`);
  const insertedListings = await db
    .insert(listings)
    .values(seedListings)
    .returning({ id: listings.id, neighborhood: listings.neighborhood });

  console.log(`📋 ${seedLeads.length} lead ekleniyor...`);
  await db.insert(leads).values(
    seedLeads.map((lead, i) => ({
      ...lead,
      sourceListingId:
        lead.source === "ilan" ? insertedListings[i % insertedListings.length].id : null,
    }))
  );

  console.log("✅ Seed tamamlandı.");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed hatası:", err);
  process.exit(1);
});
