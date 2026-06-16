const fs = require('fs');
const file = fs.realpathSync('node_modules/drizzle-kit/bin.cjs');
let c = fs.readFileSync(file, 'utf8');

c = c.replace(/return Promise\.resolve\(false\);/, 'return Promise.resolve({ statements: [] });');

fs.writeFileSync(file, c);
console.log("Patched successfully");
