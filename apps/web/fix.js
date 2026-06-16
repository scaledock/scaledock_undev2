const fs = require('fs');
let code = fs.readFileSync('app/(dashboard)/dashboard/page.tsx', 'utf8');

code = code.replace(/text-slate-900/g, 'text-slate-900 dark:text-slate-50');
code = code.replace(/text-slate-500/g, 'text-slate-500 dark:text-slate-400');
code = code.replace(/text-slate-700/g, 'text-slate-700 dark:text-slate-200');
code = code.replace(/text-slate-600/g, 'text-slate-600 dark:text-slate-300');
code = code.replace(/border-slate-100/g, 'border-slate-100 dark:border-slate-800');
code = code.replace(/border-slate-200/g, 'border-slate-200 dark:border-slate-800');
code = code.replace(/bg-slate-50\/50/g, 'bg-slate-50/50 dark:bg-[#0F172A]');
code = code.replace(/hover:bg-slate-50/g, 'hover:bg-slate-50 dark:hover:bg-[#1E293B]');
code = code.replace(/bg-white/g, 'bg-white dark:bg-[#0F172A]');
code = code.replace(/Card className="/g, 'Card className="dark:bg-[#0F172A] ');

fs.writeFileSync('app/(dashboard)/dashboard/page.tsx', code);
