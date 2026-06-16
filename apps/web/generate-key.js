const crypto = require('crypto');
const fs = require('fs');

const key = crypto.randomBytes(16).toString('hex');
console.log('Generated Key:', key);

fs.appendFileSync('C:/anam files/ScaleDock Anti v1/apps/web/.env.local', `\nENCRYPTION_KEY_V2=${key}\n`);
