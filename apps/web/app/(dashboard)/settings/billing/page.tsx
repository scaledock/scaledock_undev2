"use client";

import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function BillingPage() {
  const { data: agency, isLoading } = trpc.agency.get.useQuery();
  const { data: clients } = trpc.clients.list.useQuery();
  const { data: teamMembers } = trpc.team.getAll.useQuery();
  
  // Example usage parsing (since we don't have the explicit endpoint for billing stats right now)
  const clientsCount = clients?.length || 0;
  const teamCount = teamMembers?.length || 0;

  if (isLoading) return <div className="p-8"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;

  const planName = agency?.plan || 'trial';
  
  // Dummy logic for limits since this is frontend
  const limits: Record<string, any> = {
    trial: { clients: 5, team: 3 },
    starter: { clients: 5, team: 3 },
    pro: { clients: 20, team: 10 },
    elite: { clients: 9999, team: 9999 },
  };

  const currentLimits = limits[planName.toLowerCase()] || limits.trial;
  const clientsPercentage = currentLimits.clients === 9999 ? 0 : (clientsCount / currentLimits.clients) * 100;
  const teamPercentage = currentLimits.team === 9999 ? 0 : (teamCount / currentLimits.team) * 100;

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Billing & Plans</h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your subscription, billing details, and view invoices.</p>
      </div>

      {/* Current Plan */}
      <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-10 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Current Plan</h2>
          <div className="flex items-center space-x-3">
            <span className="text-3xl font-bold text-slate-900 dark:text-slate-50 capitalize">{planName}</span>
            <span className="bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">Active</span>
          </div>
          {agency?.trial_ends_at && new Date(agency.trial_ends_at) > new Date() && planName === 'trial' && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Your free trial ends on {new Date(agency.trial_ends_at).toLocaleDateString()}.
            </p>
          )}
        </div>
        <div className="text-right flex space-x-3">
          <Button variant="outline" className="border-slate-300 dark:border-slate-700">Cancel Subscription</Button>
          <Link href="/upgrade">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Upgrade Plan</Button>
          </Link>
        </div>
      </div>

      {/* Usage Meters */}
      <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-10">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-6">Plan Usage</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-50">Active Clients</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Clients managed in your agency</p>
              </div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {clientsCount} / {currentLimits.clients === 9999 ? 'Unlimited' : currentLimits.clients}
              </div>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${clientsPercentage}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-50">Team Members</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Users with access to your agency</p>
              </div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {teamCount} / {currentLimits.team === 9999 ? 'Unlimited' : currentLimits.team}
              </div>
            </div>
            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${teamPercentage}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Invoices */}
      <div className="bg-white dark:bg-[#0F172A] rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-4">Invoice History</h2>
        
        <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-8 text-center border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-slate-500 dark:text-slate-400">No invoices yet. Your invoices will appear here after your first payment.</p>
        </div>
      </div>
    </div>
  );
}
