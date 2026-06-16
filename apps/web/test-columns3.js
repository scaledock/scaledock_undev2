const fs = require('fs');
let content = fs.readFileSync('./db_columns.json', 'utf8');
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}
// wait, Powershell > outputs UTF-16LE. So read as utf16le
content = fs.readFileSync('./db_columns.json', 'utf16le');
if (content.charCodeAt(0) === 0xFEFF) {
  content = content.slice(1);
}
const d = JSON.parse(content);
console.log('Users columns:', d.filter(r => r.table_name === 'users').map(r => r.column_name).join(', '));
console.log('Services columns:', d.filter(r => r.table_name === 'services').map(r => r.column_name).join(', '));
console.log('Agencies columns:', d.filter(r => r.table_name === 'agencies').map(r => r.column_name).join(', '));
