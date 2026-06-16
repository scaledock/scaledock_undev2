import { db } from '../server/db';
import { ai_provider_config } from '../server/db/schema';
import { decrypt } from '../lib/encryption';

async function main() {
  try {
    const configs = await db.select().from(ai_provider_config);
    if (configs.length === 0) {
      console.log('No configurations found.');
      process.exit(0);
    }
    
    console.log(`Found ${configs.length} configs.`);
    for (const config of configs) {
      console.log('Provider:', config.provider);
      console.log('Encrypted API Key:', config.encrypted_api_key);
      const decrypted = decrypt(config.encrypted_api_key);
      console.log('Decrypted key (length):', decrypted.length);
      console.log('Decrypted begins with:', decrypted.substring(0, 4));
      
      if (decrypted === 'DECRYPTION_ERROR' || decrypted.length === 0) {
        console.error('Decryption failed for this config.');
        continue;
      }

      console.log('Testing connection to Groq...');
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${decrypted}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama3-8b-8192', max_tokens: 5, messages: [{ role: 'user', content: 'Say hi' }] })
      });
      console.log('Response status:', res.status);
      if (!res.ok) {
        const text = await res.text();
        console.error('Response text:', text);
      } else {
        console.log('Success!');
      }
    }
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
