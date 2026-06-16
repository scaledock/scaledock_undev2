"use client";

import { AgencyServicesManager } from "@/components/AgencyServicesManager";

export default function ServicesPage() {
  return (
    <div className="space-y-6 pb-20">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">Services Management</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Configure the digital marketing services your agency offers.</p>
      </div>

      <AgencyServicesManager />
    </div>
  );
}
