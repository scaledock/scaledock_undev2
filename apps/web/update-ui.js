const fs = require('fs');

const path = 'C:/anam files/ScaleDock Anti v1/apps/web/app/(dashboard)/settings/branding/page.tsx';
let content = fs.readFileSync(path, 'utf8');

// Add Eye import
content = content.replace(
  'import { Upload, FileText, Check, Loader2 } from "lucide-react";',
  'import { Upload, FileText, Check, Loader2, Eye } from "lucide-react";'
);

// Add state and reveal procedure
content = content.replace(
  'const [isUploading, setIsUploading] = useState(false);',
  `const [isUploading, setIsUploading] = useState(false);
  const [revealedGST, setRevealedGST] = useState<string | null>(null);
  const revealGST = trpc.agency.revealTaxIdentifiers.useQuery(undefined, { enabled: false });`
);

// Update GST Input
const targetInput = `<Label htmlFor="gstNumber">Tax / GST Number</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input id="gstNumber" name="gstNumber" value={formData.gstNumber} onChange={handleInputChange} className="pl-9" placeholder="22AAAAA0000A1Z5" />
              </div>`;

const replacementInput = `<Label htmlFor="gstNumber">Tax / GST Number</Label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input id="gstNumber" name="gstNumber" value={revealedGST !== null ? revealedGST : formData.gstNumber} onChange={e => {
                    if (revealedGST !== null) setRevealedGST(e.target.value);
                    handleInputChange(e);
                  }} className="pl-9" placeholder="22AAAAA0000A1Z5" />
                </div>
                {formData.gstNumber?.includes('****') && revealedGST === null && (
                   <Button type="button" variant="outline" onClick={async () => {
                     const res = await revealGST.refetch();
                     if (res.data?.gstNumber) {
                        setRevealedGST(res.data.gstNumber);
                        setFormData(prev => ({ ...prev, gstNumber: res.data.gstNumber }));
                     }
                   }} disabled={revealGST.isFetching}>
                     {revealGST.isFetching ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Eye className="w-4 h-4 mr-2"/>}
                     Show
                   </Button>
                )}
              </div>`;

content = content.replace(targetInput, replacementInput);

fs.writeFileSync(path, content);
