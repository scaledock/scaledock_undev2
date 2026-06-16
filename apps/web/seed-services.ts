import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { db } from "./server/db";
import { services } from "./server/db/schema";

const masterServices = [
  { category: 'Digital Marketing', name: 'SEO (Search Engine Optimization)' },
  { category: 'Digital Marketing', name: 'Content Marketing' },
  { category: 'Digital Marketing', name: 'Email Marketing' },
  { category: 'Digital Marketing', name: 'WhatsApp Marketing' },
  { category: 'Advertising', name: 'Meta Ads (Facebook/Instagram)' },
  { category: 'Advertising', name: 'Google Ads (PPC)' },
  { category: 'Advertising', name: 'LinkedIn Ads' },
  { category: 'Advertising', name: 'Influencer Marketing' },
  { category: 'Social Media', name: 'Social Media Management' },
  { category: 'Creative', name: 'Graphic Design' },
  { category: 'Creative', name: 'Video Production' },
  { category: 'Development', name: 'Web Development' },
  { category: 'Development', name: 'App Development' },
  { category: 'Development', name: 'UI/UX Design' },
];

async function seed() {
  console.log("Seeding master services...");
  
  for (const s of masterServices) {
    await db.insert(services).values({
      name: s.name,
      category: s.category,
      is_custom: false,
    });
  }
  
  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(console.error);
