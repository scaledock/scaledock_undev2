const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/app/(dashboard)/settings/integrations/AIProviderSettings.tsx';
let content = fs.readFileSync(path, 'utf8');

// Fix imports
content = content.replace('import { trpc } from "@/utils/trpc";', 'import { trpc } from "@/lib/trpc/client";');
content = content.replace('import { toast } from "react-hot-toast";', 'import { useToast } from "@/hooks/use-toast";');

// Hook usage
content = content.replace('export function AIProviderSettings() {', `export function AIProviderSettings() {
  const { toast } = useToast();`);

// Fix toast calls
content = content.replace(/toast\.success\((.*?)\);/g, 'toast({ title: $1 });');
content = content.replace(/toast\.error\((.*?)\);/g, 'toast({ title: $1, variant: "destructive" });');

// Fix type errors
content = content.replace(/onError: \(err\) =>/g, 'onError: (err: any) =>');
content = content.replace(/onSuccess: \(data\) =>/g, 'onSuccess: (data: any) =>');

fs.writeFileSync(path, content);
