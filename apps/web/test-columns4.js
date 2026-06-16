const fs = require('fs');
let content = fs.readFileSync('./db_columns.json', 'utf16le');
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}
const d = JSON.parse(content);
console.log('Roles columns:', d.filter(r => r.table_name === 'roles').map(r => r.column_name).join(', '));
