const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const directories = [
  'app/(dashboard)',
  'app/(portal)'
];

const replacements = [
  { regex: /\btext-slate-900(?!\s+dark:)/g, replacement: 'text-slate-900 dark:text-slate-50' },
  { regex: /\btext-slate-800(?!\s+dark:)/g, replacement: 'text-slate-800 dark:text-slate-100' },
  { regex: /\btext-slate-700(?!\s+dark:)/g, replacement: 'text-slate-700 dark:text-slate-200' },
  { regex: /\btext-slate-600(?!\s+dark:)/g, replacement: 'text-slate-600 dark:text-slate-300' },
  { regex: /\btext-slate-500(?!\s+dark:)/g, replacement: 'text-slate-500 dark:text-slate-400' },
  { regex: /\bborder-slate-100(?!\s+dark:)/g, replacement: 'border-slate-100 dark:border-slate-800' },
  { regex: /\bborder-slate-200(?!\s+dark:)/g, replacement: 'border-slate-200 dark:border-slate-800' },
  { regex: /\bborder-slate-300(?!\s+dark:)/g, replacement: 'border-slate-300 dark:border-slate-700' },
  { regex: /\bbg-slate-50\/50(?!\s+dark:)/g, replacement: 'bg-slate-50/50 dark:bg-[#0F172A]' },
  { regex: /\bhover:bg-slate-50(?!\s+dark:)/g, replacement: 'hover:bg-slate-50 dark:hover:bg-[#1E293B]' },
  { regex: /\bbg-white(?!\s+dark:)/g, replacement: 'bg-white dark:bg-[#0F172A]' },
  { regex: /Card className="(?![^"]*dark:bg-)/g, replacement: 'Card className="dark:bg-[#0F172A] ' },
  { regex: /className="bg-white(?!\s+dark:)/g, replacement: 'className="bg-white dark:bg-[#0F172A]' }
];

let files = [];
directories.forEach(dir => {
  files = files.concat(walk(dir));
});

let updatedCount = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  replacements.forEach(({ regex, replacement }) => {
    content = content.replace(regex, replacement);
  });

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${file}`);
    updatedCount++;
  }
});

console.log(`Finished updating ${updatedCount} files.`);
