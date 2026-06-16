const fs = require('fs');
let content = fs.readFileSync('C:/anam files/ScaleDock Anti v1/apps/web/server/routers/onboarding.ts', 'utf8');
content = content.replace(
  "import { agencies, users } from '../db/schema';",
  "import { agencies, users } from '../db/schema';\nimport { encrypt } from '../../lib/encryption';"
);
content = content.replace(
  "gst_number: input.gstNumber,",
  "gst_number: input.gstNumber ? encrypt(input.gstNumber) : \"\","
);
fs.writeFileSync('C:/anam files/ScaleDock Anti v1/apps/web/server/routers/onboarding.ts', content);
