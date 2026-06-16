"use client";

import React, { useState } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Card } from '@/components/ui/card';
import { Loader2, TrendingUp, TrendingDown, DollarSign, Activity, PieChart, Users, Settings2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClientProfitabilityDrawer } from '@/components/profitability/ClientProfitabilityDrawer';
import { CostManagementDrawer } from '@/components/profitability/CostManagementDrawer';
import { formatInr } from '@/lib/profitability';
import dynamic from 'next/dynamic';
import { usePermissions } from '@/components/providers/PermissionsProvider';

const ProfitabilityReportDownloader = dynamic(
  () => import('@/components/pdf/ProfitabilityReportDownloader'),
  { ssr: false }
);

export default function ProfitabilityDashboard() {
  const { roleName, isLoading: permissionsLoading } = usePermissions() as any;
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isCostDrawerOpen, setIsCostDrawerOpen] = useState(false);

  const currentRole = roleName?.toLowerCase() || '';
  const isAuthorized = currentRole === 'owner' || currentRole === 'admin';

  const { data, isLoading, refetch } = trpc.profitabilityV2.getMonthSummary.useQuery(
    { month: selectedMonth },
    { enabled: isAuthorized }
  );

  if (permissionsLoading) return null;

  if (!isAuthorized) {
    return (
      <div className="flex h-full items-center justify-center flex-col text-slate-500">
        <Activity className="w-12 h-12 mb-4 text-slate-300" />
        <h2 className="text-xl font-bold text-slate-700">Access Denied</h2>
        <p>This module is strictly restricted to Agency Owners and Admins.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  const netProfit = data?.netProfit || 0;
  const isProfitable = netProfit >= 0;

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Financial Intelligence</h1>
          <p className="text-slate-500 mt-1">Deep profitability analysis by client & overhead allocation.</p>
        </div>

        <div className="flex items-center gap-3">
          <input 
            type="month" 
            value={selectedMonth}
            onChange={handleMonthChange}
            className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#1E293B] text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button variant="outline" onClick={() => setIsCostDrawerOpen(true)} className="gap-2">
            <Settings2 className="w-4 h-4" />
            Manage Costs
          </Button>
          {data && (
            <ProfitabilityReportDownloader data={data} month={selectedMonth} />
          )}
        </div>
      </div>

      {/* Top KPIS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-6 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Revenue</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{formatInr(data?.totalRevenue || 0)}</h3>
            </div>
            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-50 dark:bg-red-900/20 rounded-full blur-2xl" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Costs</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{formatInr(data?.totalCost || 0)}</h3>
            </div>
            <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg text-red-600 dark:text-red-400">
              <PieChart className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-2xl ${isProfitable ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-rose-50 dark:bg-rose-900/20'}`} />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Net Profit</p>
              <h3 className={`text-3xl font-bold ${isProfitable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {netProfit > 0 ? '+' : ''}{formatInr(netProfit)}
              </h3>
            </div>
            <div className={`p-2 rounded-lg ${isProfitable ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400'}`}>
              {isProfitable ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Blended Margin</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-white">{Math.round(data?.marginPercent || 0)}%</h3>
            </div>
            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg text-purple-600 dark:text-purple-400">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Table */}
      <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl bg-white dark:bg-[#0F172A] overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Client Profitability Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F172A]/80">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Client</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Revenue</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Team Cost</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Tools & Misc</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Overhead Share</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Margin %</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Net Profit</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data?.clientDetails?.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    No active clients with financial data for this month.
                  </td>
                </tr>
              ) : (
                data?.clientDetails?.map((client) => (
                  <tr key={client.clientId} className="hover:bg-slate-50 dark:hover:bg-[#1E293B]/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                      {client.clientName}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                      {formatInr(client.totalRevenue)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                      {formatInr(client.teamCost)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                      {formatInr(client.toolCost + client.adSpendCost + client.miscCost)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700 dark:text-slate-300">
                      {formatInr(client.overheadShare)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold ${getMarginBadgeClass(client.grossMarginPercent)}`}>
                        {Math.round(client.grossMarginPercent)}%
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${client.netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {client.netProfit > 0 ? '+' : ''}{formatInr(client.netProfit)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedClientId(client.clientId)}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Drawers */}
      {selectedClientId && (
        <ClientProfitabilityDrawer 
          clientId={selectedClientId} 
          month={selectedMonth}
          onClose={() => setSelectedClientId(null)} 
          onUpdate={() => refetch()}
        />
      )}

      {isCostDrawerOpen && (
        <CostManagementDrawer 
          isOpen={isCostDrawerOpen} 
          onClose={() => setIsCostDrawerOpen(false)} 
          onUpdate={() => refetch()}
          month={selectedMonth}
        />
      )}

    </div>
  );
}

function getMarginBadgeClass(m: number) {
  if (m >= 30) return "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400";
  if (m >= 10) return "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400"; 
  return "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400";
}
