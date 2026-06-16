import AIInsightsClient from "./AIInsightsClient";
import { Sparkles } from "lucide-react";
import { env } from "@/lib/env";

export default function AIInsights() {
  if (env.AI_ENABLED !== 'true') {
    return (
      <div className="p-8 max-w-6xl mx-auto h-full flex items-center justify-center min-h-[70vh]">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 transform -rotate-6">
            <Sparkles className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-3">AI Insights Coming Soon</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-0">
            This feature will analyze your agency data and surface weekly summaries, anomaly alerts, and actionable recommendations automatically.
          </p>
        </div>
      </div>
    );
  }

  return <AIInsightsClient />;
}
