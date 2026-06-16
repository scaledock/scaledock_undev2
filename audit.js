const fs = require('fs');
const path = require('path');

const routersDir = path.join(process.cwd(), 'apps/web/server/routers');
const files = fs.readdirSync(routersDir).filter(f => f.endsWith('.ts'));

let anyMissing = false;

for (const f of files) {
  const content = fs.readFileSync(path.join(routersDir, f), 'utf8');
  
  // Regex to find db.select, insert, update, delete blocks roughly
  const operations = ['db.select(', 'db.update(', 'db.insert(', 'db.delete(', 'tx.select(', 'tx.update(', 'tx.insert(', 'tx.delete('];
  let fileHasOp = false;
  
  for (const op of operations) {
    if (content.includes(op)) fileHasOp = true;
  }
  
  if (fileHasOp) {
    const hasAgencyContext = content.includes('ctx.agencyId') || content.includes('ctx.user.agency_id');
    if (!hasAgencyContext) {
       console.log(`[!] File ${f} has DB operations but no mention of ctx.agencyId or ctx.user.agency_id`);
       anyMissing = true;
    }
  }
}

if (!anyMissing) {
  console.log('All files with DB ops have at least one agency check.');
}
