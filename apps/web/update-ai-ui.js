const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/app/(dashboard)/ai-insights/AIInsightsClient.tsx';
let content = fs.readFileSync(path, 'utf8');

// Add state for banners
content = content.replace(
  'const { toast } = useToast();',
  `const { toast } = useToast();
  const [errorState, setErrorState] = useState<{type: 'FORBIDDEN' | 'TOO_MANY_REQUESTS' | 'GENERIC', message: string} | null>(null);`
);

// Fetch usage data
content = content.replace(
  'const { data: insightsData, isLoading, refetch } = trpc.aiInsights.getInsights.useQuery(undefined, { staleTime: 5 * 60 * 1000 });',
  `const { data: insightsData, isLoading, refetch } = trpc.aiInsights.getInsights.useQuery(undefined, { staleTime: 5 * 60 * 1000 });
  const { data: usageData, refetch: refetchUsage } = trpc.aiInsights.getAIUsageToday.useQuery();`
);

// Update generate mutation
content = content.replace(
  `  const generateMutation = trpc.aiInsights.generateInsights.useMutation({
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      toast({ title: "Failed to generate insights", description: error.message, variant: "destructive" });
    }
  });`,
  `  const generateMutation = trpc.aiInsights.generateInsights.useMutation({
    onSuccess: () => {
      setErrorState(null);
      refetch();
      refetchUsage();
      toast({ title: "Insights generated successfully!" });
    },
    onError: (error) => {
      if (error.data?.code === 'FORBIDDEN') {
        setErrorState({ type: 'FORBIDDEN', message: error.message });
      } else if (error.data?.code === 'TOO_MANY_REQUESTS') {
        setErrorState({ type: 'TOO_MANY_REQUESTS', message: 'Daily limit reached. Resets at midnight IST.' });
      } else {
        setErrorState({ type: 'GENERIC', message: 'AI service temporarily unavailable. Please try again in a few minutes.' });
      }
    }
  });`
);

// Add the usage UI and banners
const headerToReplace = `<div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 flex items-center">
            <Sparkles className="w-6 h-6 mr-3 text-blue-500" /> AI Insights
          </h1>
          <p className="text-slate-500 mt-2">Intelligent analysis of your agency's performance this week.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setPreviewOpen(true)}>
              Preview Digest Email
            </Button>
            <Button onClick={handleGenerate} disabled={generateMutation.isPending} className="bg-blue-600 hover:bg-blue-700 text-white">`;

const replacementHeader = `
      {errorState && errorState.type === 'FORBIDDEN' && (
        <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center text-purple-800">
            <Sparkles className="w-5 h-5 mr-3" />
            <span>{errorState.message}</span>
          </div>
          <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-100">Upgrade to Growth Plan</Button>
        </div>
      )}
      
      {errorState && errorState.type === 'TOO_MANY_REQUESTS' && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-center text-orange-800">
          <AlertTriangle className="w-5 h-5 mr-3" />
          <span>{errorState.message}</span>
        </div>
      )}

      {errorState && errorState.type === 'GENERIC' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-800">
          <AlertTriangle className="w-5 h-5 mr-3" />
          <span>{errorState.message}</span>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 flex items-center">
            <Sparkles className="w-6 h-6 mr-3 text-blue-500" /> AI Insights
          </h1>
          <p className="text-slate-500 mt-2">Intelligent analysis of your agency's performance this week.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {usageData && usageData.plan !== 'starter' && (
             <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
               AI Reports used today: {usageData.used} / {usageData.limit}
             </div>
          )}
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setPreviewOpen(true)}>
              Preview Digest Email
            </Button>
            <Button onClick={handleGenerate} disabled={generateMutation.isPending || (usageData && usageData.used >= usageData.limit)} className="bg-blue-600 hover:bg-blue-700 text-white">`;

content = content.replace(headerToReplace, replacementHeader);

fs.writeFileSync(path, content);
