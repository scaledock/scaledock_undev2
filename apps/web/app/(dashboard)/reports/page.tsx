"use client";

import { trpc } from "@/lib/trpc/client";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  BarChart, Bar, LineChart, Line
} from "recharts";
import {
  Loader2, Download, TrendingUp, TrendingDown, Minus,
  Users, DollarSign, Target, CheckCircle2, BarChart2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import dynamic from "next/dynamic";
import { usePermissions } from "@/components/providers/PermissionsProvider";

const DownloadReportButton = dynamic(
  () => import("@/components/pdf/DownloadReportButton"),
  {
    ssr: false,
    loading: () => (
      <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium opacity-50 bg-slate-100 text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin" /> Preparing PDF...
      </button>
    ),
  }
);

// Reusable loading skeleton
function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <div
      className="w-full rounded-xl bg-slate-100 animate-pulse"
      style={{ height }}
    />
  );
}

// Trend badge
function TrendBadge({ value }: { value: number }) {
  if (value > 0)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600">
        <TrendingUp className="w-3 h-3" /> +{value}%
      </span>
    );
  if (value < 0)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-red-50 text-red-500">
        <TrendingDown className="w-3 h-3" /> {value}%
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-500">
      <Minus className="w-3 h-3" /> 0%
    </span>
  );
}

// Custom tooltip for charts
function CustomTooltip({ active, payload, label, prefix = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-xl p-3 text-sm">
      <p className="font-bold text-slate-900 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {prefix}{typeof p.value === "number" ? p.value.toLocaleString("en-IN") : p.value}
        </p>
      ))}
    </div>
  );
}

const cardAnim: any = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }
  }),
};

export default function ReportsPage() {
  const { permissions } = usePermissions();

  const { data: agency } = trpc.agency.get.useQuery();
  const { data: velocity, isLoading: isVelocityLoading } = trpc.analytics.getProjectVelocity.useQuery();
  const { data: distribution, isLoading: isDistLoading } = trpc.analytics.getServiceDistribution.useQuery();
  const { data: revenueTrend, isLoading: isRevenueLoading } = trpc.analytics.getMonthlyRevenueTrend.useQuery();
  const { data: clientHealth, isLoading: isHealthLoading } = trpc.analytics.getClientHealthSummary.useQuery();
  const { data: topClients, isLoading: isTopClientsLoading } = trpc.analytics.getTopClientsByRevenue.useQuery();
  const { data: leadFunnel, isLoading: isLeadLoading } = trpc.analytics.getLeadFunnel.useQuery();
  const { data: stats } = trpc.analytics.getDashboardStats.useQuery();

  const hasNoData = !isVelocityLoading && velocity?.every(v => v.tasksCompleted === 0 && v.newProjects === 0);
  const hasNoRevenue = !isRevenueLoading && revenueTrend?.every(r => r.revenue === 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Reports & Analytics
          </h1>
          <p className="text-slate-500 mt-1">
            Your agency's performance, live from the database.
          </p>
        </div>
        <DownloadReportButton
          clientName="Agency Wide Report"
          agencyName={agency?.name || "ScaleDock"}
          agencyLogo={agency?.logo_url}
          primaryColor={agency?.primary_color || "#2563EB"}
          stats={{
            activeProjects: stats?.activeProjects ?? 0,
            pendingApprovals: stats?.pendingApprovals ?? 0,
            approvedDeliverables: 0,
            monthlyBudget: stats?.totalAdSpend ?? 0,
            currency: "INR",
          }}
          approvals={[]}
          isAgencySide={true}
          className="bg-brand-blue hover:bg-blue-700 text-white shadow-lg shadow-brand-blue/25 border-0"
        />
      </motion.div>

      {/* Empty state banner */}
      {hasNoData && hasNoRevenue && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <p className="font-bold">No data yet</p>
            <p className="text-amber-700 mt-0.5">
              Add clients, create projects, complete tasks, and log profitability data — charts will populate automatically.
            </p>
          </div>
        </motion.div>
      )}

      {/* Summary stat strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Clients",
            value: stats?.totalClients ?? 0,
            icon: Users,
            color: "text-brand-blue",
            bg: "bg-blue-50",
          },
          {
            label: "Active Projects",
            value: stats?.activeProjects ?? 0,
            icon: BarChart2,
            color: "text-brand-cyan",
            bg: "bg-cyan-50",
          },
          {
            label: "Open Leads",
            value: stats?.openLeads ?? 0,
            icon: Target,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
          {
            label: "Pending Approvals",
            value: stats?.pendingApprovals ?? 0,
            icon: CheckCircle2,
            color: "text-brand-emerald",
            bg: "bg-emerald-50",
          },
        ].map((s, i) => (
          <motion.div
            key={i}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardAnim}
            whileHover={{ y: -4, scale: 1.01 }}
          >
            <Card className="border border-slate-100 shadow-sm">
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${s.bg} ${s.color} flex items-center justify-center mb-3`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  {s.label}
                </p>
                <p className="text-3xl font-black text-slate-900">{s.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Row 1: Revenue Trend + Client Health */}
      <div className="grid gap-6 md:grid-cols-7">

        {/* Monthly Revenue Trend */}
        {permissions?.viewProfitability && (
          <motion.div
            custom={0} initial="hidden" animate="visible" variants={cardAnim}
            className="md:col-span-4"
          >
            <Card className="border border-slate-100 shadow-sm h-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Monthly Revenue
                  {!isRevenueLoading && revenueTrend && (
                    <TrendBadge
                      value={
                        revenueTrend.length >= 2
                          ? revenueTrend[revenueTrend.length - 2].revenue > 0
                            ? Math.round(
                                ((revenueTrend[revenueTrend.length - 1].revenue -
                                  revenueTrend[revenueTrend.length - 2].revenue) /
                                  revenueTrend[revenueTrend.length - 2].revenue) *
                                  100
                              )
                            : 0
                          : 0
                      }
                    />
                  )}
                </CardTitle>
                <CardDescription>6-month revenue from profitability records (₹)</CardDescription>
              </CardHeader>
              <CardContent>
                {isRevenueLoading ? (
                  <ChartSkeleton />
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} dy={8} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }} dx={-4}
                          tickFormatter={(v) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`}
                        />
                        <Tooltip content={<CustomTooltip prefix="₹" />} />
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revGrad)" dot={{ fill: "#2563EB", r: 4, strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Client Health */}
        <motion.div
          custom={1} initial="hidden" animate="visible" variants={cardAnim}
          className={permissions?.viewProfitability ? "md:col-span-3" : "md:col-span-4"}
        >
          <Card className="border border-slate-100 shadow-sm h-full">
            <CardHeader>
              <CardTitle>Client Health</CardTitle>
              <CardDescription>Status breakdown across all clients</CardDescription>
            </CardHeader>
            <CardContent>
              {isHealthLoading ? (
                <ChartSkeleton height={200} />
              ) : clientHealth ? (
                <div className="space-y-4 mt-2">
                  {[
                    { label: "Active", value: clientHealth.active, total: clientHealth.total, color: "bg-brand-emerald", textColor: "text-emerald-600", barColor: "#10B981" },
                    { label: "Paused", value: clientHealth.paused, total: clientHealth.total, color: "bg-amber-400", textColor: "text-amber-600", barColor: "#F59E0B" },
                    { label: "At Risk", value: clientHealth.atRisk, total: clientHealth.total, color: "bg-red-400", textColor: "text-red-500", barColor: "#EF4444" },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                        <span className={`text-sm font-bold ${item.textColor}`}>{item.value} <span className="text-slate-400 font-normal text-xs">/ {item.total}</span></span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: item.total > 0 ? `${(item.value / item.total) * 100}%` : "0%" }}
                          transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: "easeOut" }}
                          className={`h-full rounded-full ${item.color}`}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Total Clients</span>
                      <span className="font-bold text-slate-900">{clientHealth.total}</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Row 2: Project Velocity + Service Distribution */}
      <div className="grid gap-6 md:grid-cols-7">

        {/* Project Velocity */}
        <motion.div custom={2} initial="hidden" animate="visible" variants={cardAnim} className="md:col-span-4">
          <Card className="border border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle>Project Velocity</CardTitle>
              <CardDescription>Tasks completed vs new projects launched per month</CardDescription>
            </CardHeader>
            <CardContent>
              {isVelocityLoading ? <ChartSkeleton /> : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={velocity} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} dy={8} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }} dx={-4} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: "12px" }} />
                      <Area type="monotone" dataKey="tasksCompleted" name="Tasks Completed" stroke="#2563EB" strokeWidth={2} fill="url(#taskGrad)" dot={{ fill: "#2563EB", r: 3, strokeWidth: 2, stroke: "#fff" }} />
                      <Area type="monotone" dataKey="newProjects" name="New Projects" stroke="#10B981" strokeWidth={2} fill="url(#projGrad)" dot={{ fill: "#10B981", r: 3, strokeWidth: 2, stroke: "#fff" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Service Distribution */}
        <motion.div custom={3} initial="hidden" animate="visible" variants={cardAnim} className="md:col-span-3">
          <Card className="border border-slate-100 shadow-sm h-full">
            <CardHeader>
              <CardTitle>Client Distribution</CardTitle>
              <CardDescription>Breakdown by service tier</CardDescription>
            </CardHeader>
            <CardContent>
              {isDistLoading ? <ChartSkeleton height={250} /> : distribution && distribution.length > 0 ? (
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={distribution} cx="50%" cy="45%" innerRadius={70} outerRadius={110} paddingAngle={3} dataKey="value">
                        {distribution.map((entry: any, index: number) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any) => [`${v} clients`, "Count"]} contentStyle={{ borderRadius: "10px", border: "1px solid #E2E8F0", fontSize: "13px" }} />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: "12px", paddingTop: "16px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[250px] flex flex-col items-center justify-center gap-2 text-slate-400">
                  <Users className="w-8 h-8 opacity-30" />
                  <p className="text-sm font-medium">No clients yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Row 3: Top Clients by Revenue + Lead Funnel */}
      <div className="grid gap-6 md:grid-cols-7">

        {/* Top Clients */}
        {permissions?.viewProfitability && (
          <motion.div custom={4} initial="hidden" animate="visible" variants={cardAnim} className="md:col-span-4">
            <Card className="border border-slate-100 shadow-sm">
              <CardHeader>
                <CardTitle>Top Clients This Month</CardTitle>
                <CardDescription>By revenue with margin percentage</CardDescription>
              </CardHeader>
              <CardContent>
                {isTopClientsLoading ? <ChartSkeleton height={200} /> : topClients && topClients.length > 0 ? (
                  <div className="space-y-4 mt-1">
                    {topClients.map((client: any, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-brand-blue/10 text-brand-blue flex items-center justify-center text-xs font-black shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-semibold text-slate-800 truncate">{client.name}</span>
                            <span className="text-sm font-bold text-slate-900 ml-2 shrink-0">
                              ₹{client.revenue.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(client.margin, 100)}%` }}
                                transition={{ duration: 0.8, delay: 0.4 + i * 0.08 }}
                                className="h-full rounded-full"
                                style={{ background: client.margin >= 50 ? "#10B981" : client.margin >= 20 ? "#F59E0B" : "#EF4444" }}
                              />
                            </div>
                            <span className={`text-xs font-bold shrink-0 ${client.margin >= 50 ? "text-emerald-600" : client.margin >= 20 ? "text-amber-600" : "text-red-500"}`}>
                              {client.margin}% margin
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-slate-400">
                    <DollarSign className="w-8 h-8 opacity-30" />
                    <p className="text-sm font-medium">No profitability data this month</p>
                    <p className="text-xs text-slate-400">Add revenue records in the Profitability module</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Lead Funnel */}
        <motion.div
          custom={5} initial="hidden" animate="visible" variants={cardAnim}
          className={permissions?.viewProfitability ? "md:col-span-3" : "md:col-span-4"}
        >
          <Card className="border border-slate-100 shadow-sm h-full">
            <CardHeader>
              <CardTitle>Lead Funnel</CardTitle>
              <CardDescription>Current status of all leads</CardDescription>
            </CardHeader>
            <CardContent>
              {isLeadLoading ? <ChartSkeleton height={200} /> : leadFunnel && leadFunnel.some(l => l.count > 0) ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={leadFunnel} barSize={36} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="status" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]}>
                        {leadFunnel.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center gap-2 text-slate-400">
                  <Target className="w-8 h-8 opacity-30" />
                  <p className="text-sm font-medium">No leads yet</p>
                  <p className="text-xs">Add leads in the Lead Pipeline module</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
