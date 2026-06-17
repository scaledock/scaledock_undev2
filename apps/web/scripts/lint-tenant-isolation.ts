import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

const routersDir = path.join(__dirname, '../server/routers');

let hasError = false;

function checkFile(filePath: string) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true);

  function visit(node: ts.Node) {
    if (ts.isCallExpression(node)) {
      const expr = node.expression;
      if (ts.isPropertyAccessExpression(expr)) {
        const propName = expr.name.text;
        if (propName === 'where') {
          // Check if this is chained from db.select(), db.update(), or db.delete()
          let isDbCall = false;
          let current: ts.Node = expr.expression;
          
          // Simple heuristic: just look at the whole text of the call expression
          const callText = node.getText();
          if (callText.includes('db.update') || callText.includes('db.delete')) {
             if (!callText.includes('agency_id') && !callText.includes('agencyId')) {
                 // Some operations might not need agency_id (like if checking against users.clerk_id),
                 // but we mandate an explicit bypass comment if so, e.g. /* tenant-bypass */
                 
                 // Let's get the full statement to check for comments
                 const statement = getParentStatement(node);
                 const textToCheck = statement ? sourceFile.text.substring(statement.getStart(), statement.getEnd() + 50) : callText;
                 if (!textToCheck.includes('tenant-bypass')) {
                     console.error(`\x1b[31m[Tenant Isolation Violation]\x1b[0m ${filePath}`);
                     console.error(`Missing agency_id check in db query:\n${callText.substring(0, 150)}...\n`);
                     hasError = true;
                 }
             }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
}

function getParentStatement(node: ts.Node): ts.Node | null {
    let current = node;
    while (current && !ts.isStatement(current)) {
        current = current.parent;
    }
    return current;
}

function walkDir(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.ts')) {
      checkFile(fullPath);
    }
  }
}

console.log("Checking tenant isolation...");
walkDir(routersDir);

if (hasError) {
  console.error("Tenant isolation check failed!");
  process.exit(1);
} else {
  console.log("Tenant isolation check passed.");
}
