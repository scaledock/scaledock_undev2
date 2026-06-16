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
  { regex: /\bbg-slate-100\/50(?!\s+dark:)/g, replacement: 'bg-slate-100/50 dark:bg-slate-800/50' },
  { regex: /\bbg-slate-100\/80(?!\s+dark:)/g, replacement: 'bg-slate-100/80 dark:bg-slate-800/80' },
  { regex: /\bbg-slate-200\/50(?!\s+dark:)/g, replacement: 'bg-slate-200/50 dark:bg-slate-700/50' },
  { regex: /\bbg-slate-50\/50(?!\s+dark:)/g, replacement: 'bg-slate-50/50 dark:bg-slate-900/50' }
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
