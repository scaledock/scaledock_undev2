import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

const keyHex = process.env.ENCRYPTION_KEY;
if (!keyHex || !/^[0-9a-fA-F]{64}$/.test(keyHex)) {
  throw new Error("ENCRYPTION_KEY must be a 64-character hex string. Generate with: openssl rand -hex 32");
}
const KEY = Buffer.from(keyHex, 'hex');

export function encrypt(plaintext: string): string {
  if (!plaintext) return plaintext;
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  } catch (err) {
    console.error('Encryption failed', err);
    throw new Error('Encryption failed');
  }
}

export function decrypt(ciphertext: string): string {
  if (!ciphertext) return ciphertext;
  if (!ciphertext.includes(':')) return ciphertext;

  try {
    const parts = ciphertext.split(':');
    
    if (parts.length === 3) {
      const [ivHex, tagHex, encryptedHex] = parts;
      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');
      const encrypted = Buffer.from(encryptedHex, 'hex');
      
      const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
      decipher.setAuthTag(tag);
      return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
    }
    
    return ciphertext;
  } catch (err) {
    console.error('Decryption failed', err);
    return 'DECRYPTION_ERROR';
  }
}

export function maskPAN(pan: string): string {
  if (!pan) return pan;
  return "XXXXXX" + pan.slice(-4);
}

export function maskGST(gst: string): string {
  if (!gst) return gst;
  return "XXXXXXXXXXX" + gst.slice(-4);
}
