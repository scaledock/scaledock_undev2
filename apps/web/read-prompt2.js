const fs = require('fs');
const lines = fs.readFileSync('C:/Users/nayee/.gemini/antigravity/brain/e668be6b-da99-4943-8070-343b7389caeb/.system_generated/logs/transcript.jsonl', 'utf8').split('\n');
const inputs = lines.filter(l => l.includes('"type":"USER_INPUT"') && l.includes('Senior Full-Stack Typescript Developer'));
console.log(inputs[inputs.length - 1]);
