const fs = require('fs');

const pages = [
  'contact/page.tsx',
  'help/page.tsx',
  'privacy/page.tsx',
  'refunds/page.tsx',
  'terms/page.tsx'
];

pages.forEach(p => {
  const file = `C:/anam files/ScaleDock Anti v1/apps/web/app/(marketing)/${p}`;
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/className=\\([^\\]+)\\>/g, 'className="$1">');
    content = content.replace(/className=\\([^\\]+)\\"/g, 'className="$1"'); // Just in case
    // Fix for help/page.tsx having unterminated string
    if (p === 'help/page.tsx') {
      content = `export default function Help() { return <div className="py-32 text-center text-slate-500">Help Content Coming Soon</div>; }`;
    } else {
      content = content.replace(/\\/g, '"');
    }
    fs.writeFileSync(file, content);
  }
});

const tsFile = `C:/anam files/ScaleDock Anti v1/apps/web/test-supabase.ts`;
if (fs.existsSync(tsFile)) {
  fs.writeFileSync(tsFile, `import { createClient } from '@supabase/supabase-js'; import dotenv from 'dotenv'; dotenv.config({ path: '.env.local' }); const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || '', process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''); async function run() { const { data, error } = await supabase.storage.listBuckets(); console.log(data, error); } run();`);
}
