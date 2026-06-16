const { spawn } = require('child_process');

const p = spawn('pnpm', ['drizzle-kit', 'generate'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

p.stdout.on('data', (data) => {
  const str = data.toString();
  console.log(str);
  // If it prompts for rename or drop, just press enter (which defaults to 'no, it's not a rename')
  if (str.includes('?') || str.includes('rename') || str.includes('❯')) {
    console.log('Sending Enter key...');
    p.stdin.write('\n');
  }
});

p.stderr.on('data', (data) => {
  console.error(data.toString());
});

p.on('close', (code) => {
  console.log(`Process exited with code ${code}`);
});
