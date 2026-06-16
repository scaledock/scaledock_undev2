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
  // bg-slate-50 (but not bg-slate-50/50 or bg-slate-500)
  { regex: /\bbg-slate-50(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-slate-50 dark:bg-slate-900/50' },
  { regex: /\bbg-slate-100(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-slate-100 dark:bg-slate-800' },
  { regex: /\bhover:bg-slate-100(?![/\w]|(?:\s+dark:))/g, replacement: 'hover:bg-slate-100 dark:hover:bg-slate-800' },
  { regex: /\bhover:bg-slate-50(?![/\w]|(?:\s+dark:))/g, replacement: 'hover:bg-slate-50 dark:hover:bg-slate-800' },
  { regex: /\bbg-blue-50(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-blue-50 dark:bg-blue-900/20' },
  { regex: /\bbg-emerald-50(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { regex: /\bbg-red-50(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-red-50 dark:bg-red-900/20' },
  { regex: /\bbg-amber-50(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-amber-50 dark:bg-amber-900/20' },
  { regex: /\bbg-emerald-100(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-emerald-100 dark:bg-emerald-900/40' },
  { regex: /\bbg-red-100(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-red-100 dark:bg-red-900/40' },
  { regex: /\bbg-amber-100(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-amber-100 dark:bg-amber-900/40' },
  { regex: /\bbg-blue-100(?![/\w]|(?:\s+dark:))/g, replacement: 'bg-blue-100 dark:bg-blue-900/40' },
  { regex: /\btext-emerald-800(?![/\w]|(?:\s+dark:))/g, replacement: 'text-emerald-800 dark:text-emerald-400' },
  { regex: /\btext-amber-800(?![/\w]|(?:\s+dark:))/g, replacement: 'text-amber-800 dark:text-amber-400' },
  { regex: /\btext-red-800(?![/\w]|(?:\s+dark:))/g, replacement: 'text-red-800 dark:text-red-400' },
  { regex: /\btext-blue-800(?![/\w]|(?:\s+dark:))/g, replacement: 'text-blue-800 dark:text-blue-400' },
  { regex: /\btext-emerald-600(?![/\w]|(?:\s+dark:))/g, replacement: 'text-emerald-600 dark:text-emerald-400' },
  { regex: /\btext-amber-600(?![/\w]|(?:\s+dark:))/g, replacement: 'text-amber-600 dark:text-amber-400' },
  { regex: /\btext-red-600(?![/\w]|(?:\s+dark:))/g, replacement: 'text-red-600 dark:text-red-400' },
  { regex: /\btext-blue-600(?![/\w]|(?:\s+dark:))/g, replacement: 'text-blue-600 dark:text-blue-400' },
  { regex: /\btext-brand-dark(?![/\w]|(?:\s+dark:))/g, replacement: 'text-brand-dark dark:text-slate-50' }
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
