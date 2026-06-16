const fs = require('fs');
const p = 'C:/anam files/ScaleDock Anti v1/apps/web/app/(auth)/onboarding/page.tsx';
fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/min-h-screen/g, 'min-h-[100dvh]'));
