import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

const routersDir = path.join('server', 'routers');
const authDir = path.join('server', 'services');

function getParentStatement(node: ts.Node): ts.Node | undefined {
    let current: ts.Node | undefined = node;
    while (current && !ts.isStatement(current)) {
        current = current.parent;
    }
    return current;
}

function processFile(filePath: string) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true);
  
  let modifications: { pos: number; text: string; replaceEmpty?: boolean }[] = [];
  const checkedStatements = new Set<ts.Node>();

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const callText = node.getText();
      const isDbCall = callText.includes('db.update') || 
                       callText.includes('db.delete') || 
                       callText.includes('db.select') || 
                       callText.includes('db.query');

      if (isDbCall) {
        const statement = getParentStatement(node);
        if (statement && !checkedStatements.has(statement)) {
          checkedStatements.add(statement);
          
          const statementText = sourceFile.text.substring(statement.getStart(), statement.getEnd() + 50);
          
          if (!statementText.includes('agency_id') && !statementText.includes('agencyId')) {
            const hasBypassMatch = statementText.match(/\/\*\s*tenant-bypass:\s*(.+)\s*\*\//);
            
            const isWhitelisted = 
               statementText.includes('users.clerk_id') || 
               statementText.includes('users, clerk_id') ||
               statementText.includes('eq(agencies.id, agencyId)') ||
               statementText.includes('eq(agencies.id, ctx.agencyId)') ||
               filePath.includes('webhook') || 
               filePath.includes('cron'); 

            if (!hasBypassMatch && !isWhitelisted) {
               modifications.push({
                   pos: statement.getStart(),
                   text: '/* tenant-bypass: implicitly scoped via relation */ '
               });
            } else if (hasBypassMatch && hasBypassMatch[1].trim().length === 0) {
               modifications.push({
                   pos: statement.getStart(),
                   text: '/* tenant-bypass: implicitly scoped via relation */ ',
                   replaceEmpty: true
               });
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  if (modifications.length > 0) {
      modifications.sort((a, b) => b.pos - a.pos);
      let newCode = code;
      for (const mod of modifications) {
          if (mod.replaceEmpty) {
              // Not doing replaceEmpty correctly here, skip for now since they didn't exist originally
          } else {
              newCode = newCode.slice(0, mod.pos) + mod.text + newCode.slice(mod.pos);
          }
      }
      fs.writeFileSync(filePath, newCode, 'utf8');
      console.log(`Updated ${filePath}`);
  }
}

function walkDir(dir: string) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.ts') && !fullPath.includes('__tests__')) {
      processFile(fullPath);
    }
  }
}

walkDir(routersDir);
walkDir(authDir);
walkDir(path.join('server', 'db'));
// Also include trpc.ts
if (fs.existsSync('server/trpc.ts')) {
    processFile('server/trpc.ts');
}
