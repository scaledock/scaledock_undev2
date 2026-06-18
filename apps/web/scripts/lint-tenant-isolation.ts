import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

const routersDir = path.join(__dirname, '../server/routers');
const authDir = path.join(__dirname, '../server');
const apiDir = path.join(__dirname, '../app/api');

let hasError = false;

export function checkFile(filePath: string, fileCode?: string): boolean {
  let fileHasError = false;
  const code = fileCode ?? fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true);

  // We will track statements we have already checked to avoid duplicate alerts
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
          
          const statementText = sourceFile.text.substring(statement.getFullStart(), statement.getEnd() + 50);
          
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
               console.error(`\x1b[31m[Tenant Isolation Violation]\x1b[0m ${filePath}`);
               console.error(`Missing agency_id check in db query:\n${statementText.substring(0, 150)}...\n`);
               fileHasError = true;
               hasError = true;
            } else if (hasBypassMatch && hasBypassMatch[1].trim().length === 0) {
               console.error(`\x1b[31m[Tenant Isolation Violation]\x1b[0m ${filePath}`);
               console.error(`tenant-bypass comment must include a reason:\n${statementText.substring(0, 150)}...\n`);
               fileHasError = true;
               hasError = true;
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return fileHasError;
}

function getParentStatement(node: ts.Node): ts.Node | null {
    let current = node;
    while (current && !ts.isStatement(current)) {
        current = current.parent;
    }
    return current;
}

function walkDir(dir: string) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.ts') && !fullPath.includes('__tests__')) {
      checkFile(fullPath);
    }
  }
}

if (require.main === module) {
  console.log("Checking tenant isolation...");
  walkDir(routersDir);
  walkDir(authDir); // check trpc.ts context
  // walkDir(apiDir);

  if (hasError) {
    console.error("Tenant isolation check failed!");
    process.exit(1);
  } else {
    console.log("Tenant isolation check passed.");
  }
}
