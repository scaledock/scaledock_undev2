const crypto = require('crypto');
const fs = require('fs');
const key = crypto.randomBytes(16).toString('hex');
fs.appendFileSync('C:/anam files/ScaleDock Anti v1/apps/web/.env.local', `\nENCRYPTION_KEY=${key}\n`);
console.log('Appended to .env.local');
