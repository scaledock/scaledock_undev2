const fs = require('fs');

function replaceErrors(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('throw new Error(')) {
    // Add TRPCError import if missing
    if (!content.includes('TRPCError')) {
      content = `import { TRPCError } from '@trpc/server';\n` + content;
    }
    
    // Replacements
    content = content.replace(/throw new Error\("([^"]+not found[^"]*)"\)/gi, 'throw new TRPCError({ code: "NOT_FOUND", message: "$1" })');
    content = content.replace(/throw new Error\("Unauthorized"\)/gi, 'throw new TRPCError({ code: "UNAUTHORIZED", message: "Unauthorized" })');
    content = content.replace(/throw new Error\("([^"]+)"\)/gi, 'throw new TRPCError({ code: "BAD_REQUEST", message: "$1" })');
    content = content.replace(/throw new Error\((err\.message \|\| "[^"]+")\)/g, 'throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: $1 })');
    content = content.replace(/throw new Error\('([^']+)'\)/gi, 'throw new TRPCError({ code: "BAD_REQUEST", message: "$1" })');
    
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
}

const dir = 'C:/anam files/ScaleDock Anti v1/apps/web/server/routers';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'));
files.forEach(f => replaceErrors(`${dir}/${f}`));
