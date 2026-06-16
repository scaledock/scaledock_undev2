const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/app/(dashboard)/ai-insights/AIInsightsClient.tsx';
let content = fs.readFileSync(path, 'utf8');

// Add config query
if (!content.includes('trpc.aiProvider.getAIProviderConfig.useQuery()')) {
  const insertIndex = content.indexOf('const { data: insightsData');
  const insertStr = `  const { data: aiConfig } = trpc.aiProvider.getAIProviderConfig.useQuery();
  const [showBanner, setShowBanner] = useState(true);
  
`;
  content = content.slice(0, insertIndex) + insertStr + content.slice(insertIndex);
}

// Add banner after header
if (!content.includes('⚡ Add your own AI API key')) {
  const headerEndIndex = content.indexOf('</div>\n\n      {generateMutation.isPending');
  const bannerStr = `
      {showBanner && !aiConfig && (
        <div className="mb-8 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4 flex items-start justify-between text-indigo-800 dark:text-indigo-300">
          <div className="flex items-start">
            <Sparkles className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">⚡ Add your own AI API key in Settings → Integrations to unlock unlimited AI Insights.</p>
              <a href="/settings/integrations" className="text-sm font-semibold underline mt-1 inline-block">Add Key</a>
            </div>
          </div>
          <button onClick={() => setShowBanner(false)} className="text-indigo-400 hover:text-indigo-600">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
`;
  content = content.slice(0, headerEndIndex) + bannerStr + content.slice(headerEndIndex);
}

fs.writeFileSync(path, content);
