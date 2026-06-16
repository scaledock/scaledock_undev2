import 'dotenv/config';
import { db } from '../server/db';
import { agencies } from '../server/db/schema';
import { encrypt } from '../lib/encryption';
import { eq } from 'drizzle-orm';

async function migrate() {
  console.log("Starting GST encryption migration...");
  
  try {
    const allAgencies = await db.select().from(agencies);
    let encryptedCount = 0;
    let skippedCount = 0;

    for (const agency of allAgencies) {
      if (!agency.gst_number) {
        skippedCount++;
        continue;
      }

      // Check for double encryption (aes-256-gcm uses iv:tag:encrypted)
      const parts = agency.gst_number.split(':');
      if (parts.length === 3 && parts[0].length === 32 && parts[1].length === 32) {
        console.log(`Skipping agency ${agency.id} - GST already encrypted.`);
        skippedCount++;
        continue;
      }

      // Encrypt
      try {
        const encryptedGST = encrypt(agency.gst_number);
        await db.update(agencies)
          .set({ gst_number: encryptedGST })
          .where(eq(agencies.id, agency.id));
        console.log(`Success: Encrypted GST for agency ${agency.id}`);
        encryptedCount++;
      } catch (err) {
        console.error(`Failed: Could not encrypt GST for agency ${agency.id}`, err);
      }
    }

    console.log(`\nMigration Complete.`);
    console.log(`Successfully Encrypted: ${encryptedCount}`);
    console.log(`Skipped (Null/Already Encrypted): ${skippedCount}`);
    process.exit(0);
  } catch (error) {
    console.error("Migration failed due to an unexpected error:", error);
    process.exit(1);
  }
}

migrate();
