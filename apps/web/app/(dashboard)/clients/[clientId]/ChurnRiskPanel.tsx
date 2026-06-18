"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingUp, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc/client";

export default function ChurnRiskPanel({ clientId }: { clientId: string }) {
  const { data: signals, refetch: refetchSignals } = trpc.churn.listSignals.useQuery({ clientId });
  const { data: history } = trpc.churn.history.useQuery({ clientId });
  const recalculateMutation = trpc.churn.recalculate.useMutation({
    onSuccess: () => refetchSignals()
  });
  const resolveMutation = trpc.churn.resolveSignal.useMutation({
    onSuccess: () => refetchSignals()
  });

  const activeSignals = signals?.filter(s => !s.resolved) || [];
  
  // A simple calculation for frontend display, actual value is in client object
  // but we can compute from history too.
  const latestScore = history && history.length > 0 ? parseFloat(history[0].score) : 0;
  
  let gaugeColor = "text-emerald-500";
  if (latestScore > 0.75) gaugeColor = "text-red-600";
  else if (latestScore > 0.5) gaugeColor = "text-orange-500";
  else if (latestScore > 0.25) gaugeColor = "text-amber-500";

  return (
    <Card className="border-red-100 dark:border-red-900/30 shadow-sm bg-gradient-to-br from-white to-red-50/30 dark:from-[#0F172A] dark:to-red-950/10">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Churn Risk Analysis
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => recalculateMutation.mutate({ clientId })}
            disabled={recalculateMutation.isPending}
            className="h-8"
          >
            {recalculateMutation.isPending ? "Calculating..." : "Recalculate"}
          </Button>
        </div>
        <CardDescription>AI-driven retention indicators and detected risk factors</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gauge Section */}
          <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                <circle 
                  cx="50" cy="50" r="40" 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  strokeDasharray={`${Math.min(latestScore * 100, 100) * 2.51} 251.2`} 
                  className={gaugeColor} 
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-black">{Math.round(latestScore * 100)}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Risk Score</span>
              </div>
            </div>
          </div>

          {/* Signals List */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Detected Signals</h4>
            {activeSignals.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                <ShieldCheck className="w-4 h-4" />
                No active risk signals detected.
              </div>
            ) : (
              <div className="space-y-2">
                {activeSignals.map((signal) => (
                  <div key={signal.id} className="flex items-start justify-between p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={`w-4 h-4 mt-0.5 ${signal.severity === 'high' ? 'text-red-500' : signal.severity === 'medium' ? 'text-orange-500' : 'text-amber-500'}`} />
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{signal.signal_type.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-slate-500 capitalize">Severity: {signal.severity}</p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-8"
                      onClick={() => resolveMutation.mutate({ signalId: signal.id })}
                      disabled={resolveMutation.isPending}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Resolve
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
