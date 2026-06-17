import { db } from '../server/db';
import { team_salary } from '../server/db/schema';
import crypto from 'crypto';
import { encrypt } from '../lib/encryption';
import { eq, isNotNull, or } from 'drizzle-orm';

const ALGORITHM = 'aes-256-gcm';
const FALLBACK_KEY = Buffer.from('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef', 'hex');

function decryptWithFallback(ciphertext: string): string {
  if (!ciphertext || !ciphertext.includes(':')) return ciphertext;
  try {
    const parts = ciphertext.split(':');
    if (parts.length === 3) {
      const [ivHex, tagHex, encryptedHex] = parts;
      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');
      const encrypted = Buffer.from(encryptedHex, 'hex');
      
      const decipher = crypto.createDecipheriv(ALGORITHM, FALLBACK_KEY, iv);
      decipher.setAuthTag(tag);
      return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
    }
    return ciphertext;
  } catch (err) {
    return 'DECRYPTION_ERROR';
  }
}

async function run() {
  console.log('Starting fallback re-encryption script...');

  if (!process.env.ENCRYPTION_KEY || !/^[0-9a-fA-F]{64}$/.test(process.env.ENCRYPTION_KEY)) {
    throw new Error('Valid 64-char hex ENCRYPTION_KEY must be present in env to run this script.');
  }

  const salaries = await db.select().from(team_salary).where(
    or(isNotNull(team_salary.bank_account_number_encrypted), isNotNull(team_salary.pan_number_encrypted))
  );
  let updatedAccounts = 0;

  for (const salary of salaries) {
    let changed = false;
    let newBank = salary.bank_account_number_encrypted;
    let newPan = salary.pan_number_encrypted;

    if (salary.bank_account_number_encrypted && salary.bank_account_number_encrypted.includes(':')) {
      const decrypted = decryptWithFallback(salary.bank_account_number_encrypted);
      if (decrypted && decrypted !== 'DECRYPTION_ERROR' && decrypted !== salary.bank_account_number_encrypted) {
        newBank = encrypt(decrypted);
        changed = true;
      }
    }

    if (salary.pan_number_encrypted && salary.pan_number_encrypted.includes(':')) {
      const decryptedPan = decryptWithFallback(salary.pan_number_encrypted);
      if (decryptedPan && decryptedPan !== 'DECRYPTION_ERROR' && decryptedPan !== salary.pan_number_encrypted) {
        newPan = encrypt(decryptedPan);
        changed = true;
      }
    }

    if (changed) {
      await db.update(team_salary)
        .set({ bank_account_number_encrypted: newBank, pan_number_encrypted: newPan })
        .where(eq(team_salary.id, salary.id));
      updatedAccounts++;
    }
  }

  console.log(`Successfully re-encrypted ${updatedAccounts} salary records.`);
}

run().catch(console.error);
