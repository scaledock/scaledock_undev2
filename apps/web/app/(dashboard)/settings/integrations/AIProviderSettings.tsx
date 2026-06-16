"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Sparkles, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AIProviderSettings() {
  const { toast } = useToast();
  const [provider, setProvider] = useState<"groq" | "openai" | "gemini">("groq");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  const utils = trpc.useUtils();
  const { data: config, isLoading } = trpc.aiProvider.getAIProviderConfig.useQuery();

  const saveMutation = trpc.aiProvider.saveAIProviderConfig.useMutation({
    onSuccess: () => {
      toast({ title: "API key saved successfully." });
      utils.aiProvider.getAIProviderConfig.invalidate();
      setApiKey(""); // clear input after saving
    },
    onError: (err: any) => {
      toast({ title: err.message || "Failed to save API key.", variant: "destructive" });
    }
  });

  const testMutation = trpc.aiProvider.testAIProviderConnection.useMutation({
    onSuccess: (data: any) => {
      if (data.success) {
        toast({ title: "Connection test passed!" });
      } else {
        toast({ title: data.error || "Connection failed.", variant: "destructive" });
      }
      utils.aiProvider.getAIProviderConfig.invalidate();
    },
    onError: (err: any) => {
      toast({ title: err.message || "Connection test failed.", variant: "destructive" });
    }
  });

  const removeMutation = trpc.aiProvider.removeAIProviderConfig.useMutation({
    onSuccess: () => {
      toast({ title: "Custom AI provider removed." });
      utils.aiProvider.getAIProviderConfig.invalidate();
    }
  });

  if (isLoading) {
    return <div className="p-6 border rounded-xl flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">AI Provider</h3>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Connect your own AI API key to power ScaleDock's AI Insights. Your key is encrypted and never shared.
      </p>

      <div className="space-y-4 max-w-xl">
        <div className="space-y-2">
          <Label>Provider</Label>
          <Select value={provider} onValueChange={(val: any) => setProvider(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="groq">Groq (Recommended — Free tier available)</SelectItem>
              <SelectItem value="openai">OpenAI (GPT-4o)</SelectItem>
              <SelectItem value="gemini">Google Gemini</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>API Key</Label>
          <div className="relative">
            <Input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                provider === "groq" ? "gsk_..." :
                provider === "openai" ? "sk-..." :
                "AIza..."
              }
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            {provider === "groq" && <>Get your free API key at <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">console.groq.com/keys</a> → Create API Key</>}
            {provider === "openai" && <>Get your key at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">platform.openai.com/api-keys</a></>}
            {provider === "gemini" && <>Get your key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">aistudio.google.com/app/apikey</a></>}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button 
            onClick={() => saveMutation.mutate({ provider, apiKey })} 
            disabled={!apiKey || saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Key
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => testMutation.mutate()} 
            disabled={!config || testMutation.isPending}
          >
            {testMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Test Connection
          </Button>
          
          {config && (
            <Button 
              variant="ghost" 
              className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-auto"
              onClick={() => removeMutation.mutate()}
              disabled={removeMutation.isPending}
            >
              Remove Key
            </Button>
          )}
        </div>

        {config && (
          <div className="pt-4 border-t mt-4">
            <div className="flex items-center gap-2">
              {config.isActive ? (
                <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Connected · {config.provider === 'groq' ? 'Groq' : config.provider === 'openai' ? 'OpenAI' : 'Gemini'} · Last tested {config.testedAt ? new Date(config.testedAt).toLocaleDateString() : 'recently'}
                </div>
              ) : (
                <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                  <XCircle className="w-3.5 h-3.5 mr-1.5" />
                  Connection failed — check your API key
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-mono">Current key: {config.maskedApiKey}</p>
          </div>
        )}
        {!config && (
          <div className="pt-4 border-t mt-4">
            <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              Not configured — falling back to platform limits
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
