import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

// We must use the exact 32 byte key for AES-256-GCM.
const getKey = () => {
  let keyHex = process.env.ENCRYPTION_KEY;
  if (!keyHex) {
    // For development fallback if not set. In production it must be set.
    keyHex = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  }
  
  // aes-256-gcm requires exactly 32 bytes (64 hex characters)
  if (keyHex.length < 64) {
    keyHex = keyHex.padEnd(64, '0');
  } else if (keyHex.length > 64) {
    keyHex = keyHex.substring(0, 64);
  }
  
  return Buffer.from(keyHex, 'hex');
};

export function encrypt(plaintext: string): string {
  if (!plaintext) return plaintext;
  try {
    const KEY = getKey();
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
  // if it's not encrypted (no colon separator), return it as is.
  // This is a safety check in case plaintext somehow gets passed in.
  if (!ciphertext.includes(':')) return ciphertext;

  try {
    const KEY = getKey();
    const parts = ciphertext.split(':');
    
    // GCM format expects iv:tag:encrypted
    if (parts.length === 3) {
      const [ivHex, tagHex, encryptedHex] = parts;
      const iv = Buffer.from(ivHex, 'hex');
      const tag = Buffer.from(tagHex, 'hex');
      const encrypted = Buffer.from(encryptedHex, 'hex');
      
      const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
      decipher.setAuthTag(tag);
      return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
    }
    
    return ciphertext; // Fallback to raw string if format does not match
  } catch (err) {
    console.error('Decryption failed', err);
    return 'DECRYPTION_ERROR';
  }
}

export function maskPAN(pan: string): string {
  if (!pan || pan.length < 10) return pan;
  // Shows ABCDE****F
  return pan.slice(0, 5) + '****' + pan.slice(-1);
}

export function maskGST(gst: string): string {
  if (!gst || gst.length < 15) return gst;
  // Shows 29ABCDE****1Z5
  return gst.slice(0, 7) + '****' + gst.slice(-3);
}
