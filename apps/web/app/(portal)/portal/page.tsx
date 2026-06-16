"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Eye, MousePointerClick, CircleDollarSign, Download, ArrowUpRight, ArrowDownRight, FileText, Megaphone, CheckSquare } from "lucide-react";
import Link from "next/link";
import dynamic from 'next/dynamic';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DownloadReportButton = dynamic(() => import('@/components/pdf/DownloadReportButton'), { 
  ssr: false,
  loading: () => <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all shadow-sm opacity-50 bg-slate-300"><Loader2 className="w-4 h-4 animate-spin" /> Preparing PDF...</button>
});

export default function PortalDashboardPage() {
  const { data, isLoading, error } = trpc.portal.getClientDashboard.useQuery();

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 text-red-500">
        Error loading portal: {error.message}
      </div>
    );
  }

  const primaryColor = data?.agency?.primary_color || "#3b82f6";
  const stats = data?.stats;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Welcome back, {data?.client?.name}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Here is the latest snapshot of your campaign performance.</p>
        </div>
        <DownloadReportButton
          clientName={data?.client?.name || "Client"}
          agencyName={data?.agency?.name || "ScaleDock"}
          agencyLogo={data?.agency?.logo_url}
          primaryColor={primaryColor}
          stats={stats}
          approvals={data?.pendingApprovals || []}
          isAgencySide={false}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium text-sm transition-all hover:opacity-90 shadow-sm"
          style={{ backgroundColor: primaryColor }}
        />
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        {/* Active Projects */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Active Projects</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{stats?.activeProjects}</h3>
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Pending Approvals</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{stats?.pendingApprovals}</h3>
            </div>
          </CardContent>
        </Card>

        {/* Approved Deliverables */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                <CheckSquare className="w-6 h-6" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Approved Deliverables</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50">{stats?.approvedDeliverables}</h3>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Budget */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-500 group-hover:scale-110 transition-transform">
                <CircleDollarSign className="w-6 h-6" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Monthly Budget</p>
              <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: stats?.currency || 'USD' }).format(stats?.monthlyBudget || 0)}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Chart Area */}
        <Card className="dark:bg-[#0F172A] lg:col-span-2 border-none shadow-sm rounded-xl">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Traffic Overview</h3>
            <select className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-none rounded-md px-3 py-1.5 outline-none cursor-pointer">
              <option>Last 30 Days</option>
              <option>Last 7 Days</option>
              <option>This Year</option>
            </select>
          </div>
          <CardContent className="p-6 min-h-[300px] w-full">
            {data?.chartData && data.chartData.length > 0 ? (
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#64748b' }} 
                      dy={10}
                      minTickGap={20}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      allowDecimals={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '8px', color: '#fff', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: primaryColor, fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="activity" 
                      stroke={primaryColor} 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorActivity)" 
                      activeDot={{ r: 6, strokeWidth: 0, fill: primaryColor }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                No activity data available yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Pending Approvals</h3>
            {data?.pendingApprovals && data.pendingApprovals.length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                {data.pendingApprovals.length} Action Required
              </span>
            )}
          </div>
          <CardContent className="p-0 flex-1 flex flex-col">
            {data?.pendingApprovals && data.pendingApprovals.length > 0 ? (
              <div className="divide-y divide-slate-100 flex-1">
                {data.pendingApprovals.slice(0, 4).map((approval: any) => (
                  <div key={approval.id} className="p-5 hover:bg-slate-50 dark:hover:bg-[#1E293B] transition-colors group">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-500 shrink-0">
                        {approval.title.toLowerCase().includes('social') || approval.title.toLowerCase().includes('ad') ? (
                          <Megaphone className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">{approval.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                          Review final graphics before publishing...
                        </p>
                        <button 
                          className="mt-3 text-xs font-bold text-white px-4 py-1.5 rounded-md shadow-sm transition-opacity hover:opacity-90"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[200px]">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-3">
                  <CheckSquare className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">You're all caught up!</p>
                <p className="text-xs text-slate-400 mt-1">No pending approvals at the moment.</p>
              </div>
            )}
            
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 mt-auto bg-slate-50/50 dark:bg-[#0F172A] rounded-b-xl">
              <Link 
                href="/portal/approvals" 
                className="text-sm font-bold block text-center transition-opacity hover:opacity-80"
                style={{ color: primaryColor }}
              >
                View All Approvals
              </Link>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
