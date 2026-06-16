import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

async function main() {
  const { data, error } = await supabaseAdmin.storage.getBucket('approvals');
  
  if (error && error.message.includes('not found')) {
    console.log("Bucket not found, creating 'approvals' bucket...");
    const { data: createData, error: createError } = await supabaseAdmin.storage.createBucket('approvals', {
      public: false,
      fileSizeLimit: 52428800, // 50MB
    });
    if (createError) {
      console.error("Failed to create bucket", createError);
    } else {
      console.log("Bucket created successfully!");
    }
  } else if (error) {
    console.error("Error checking bucket", error);
  } else {
    console.log("Bucket 'approvals' already exists!");
  }
}

main();
