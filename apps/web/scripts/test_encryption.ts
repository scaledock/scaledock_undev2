import { encrypt, decrypt } from '../lib/encryption';

const plain = 'sk-test-key-1234';
const encrypted = encrypt(plain);
console.log('Encrypted:', encrypted);
const decrypted = decrypt(encrypted);
console.log('Decrypted:', decrypted);

if (plain === decrypted) {
  console.log('Encryption works perfectly.');
} else {
  console.error('Encryption mismatch!');
}
