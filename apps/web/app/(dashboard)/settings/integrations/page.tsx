import { Button } from "@/components/ui/button";
import { AlertCircle, Plus } from "lucide-react";

import { AIProviderSettings } from "./AIProviderSettings";

export default function IntegrationsPage() {
  const integrations = [
    { name: "Meta Ads", description: "Pull live ad spend and ROAS into the portal.", icon: "Ⓜ️" },
    { name: "Google Ads", description: "Sync Google Ads campaigns and conversions.", icon: "🔍" },
    { name: "Google Analytics 4", description: "Show website traffic and conversion goals.", icon: "📈" },
    { name: "HubSpot CRM", description: "Two-way sync for clients and contacts.", icon: "🧡" },
    { name: "Zoho CRM", description: "Connect ScaleDock with your Zoho ecosystem.", icon: "💼" },
    { name: "WhatsApp (Twilio)", description: "Automated WhatsApp alerts for approvals.", icon: "💬" },
    { name: "Slack", description: "Get notifications for approvals and new leads.", icon: "🔔" },
    { name: "Google Drive", description: "Sync client folders to your Google Workspace.", icon: "📁" },
  ];

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Integrations</h1>
          <p className="text-slate-500 dark:text-slate-400">Connect ScaleDock with the tools you already use.</p>
        </div>
      </div>

      <AIProviderSettings />

      <div className="mb-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg p-4 flex items-start text-blue-800 dark:text-blue-400">
        <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold text-blue-900">Integrations are in Beta</h4>
          <p className="text-sm mt-1">We are actively building direct connections to the tools your agency already uses. Vote for which integration you want first by contacting support.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => (
          <div key={integration.name} className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-start relative group">
            <div className="absolute inset-0 bg-slate-50/50 dark:bg-[#0F172A] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px] z-10">
              <span className="bg-slate-900 text-white px-3 py-1.5 rounded-md text-sm font-medium shadow-sm">
                Coming Soon
              </span>
            </div>
            
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-2xl mb-4">
              {integration.icon}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-1">{integration.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-1">{integration.description}</p>
            
            <Button variant="outline" className="w-full pointer-events-none">
              <Plus className="w-4 h-4 mr-2" />
              Connect
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
