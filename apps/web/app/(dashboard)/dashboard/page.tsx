"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, FolderKanban, Activity, Calendar, Plus, MessageSquare, CheckCircle, UploadCloud, UserPlus, FileText, MoreHorizontal, TrendingUp, Zap } from "lucide-react";
import Link from "next/link";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { permissions, roleName, isLoading: isLoadingPermissions } = usePermissions();
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingPermissions && permissions) {
      // If BDE (only has leads access)
      if (permissions.viewLeads && permissions.viewClients === "NONE" && permissions.viewTasks === "NONE") {
        router.push("/leads");
      }
      // If purely task-based role (Content Writer, Designer, Editor)
      else if (permissions.viewTasks !== "NONE" && permissions.viewClients === "NONE" && permissions.viewReports === "NONE") {
        router.push("/projects");
      }
    }
  }, [permissions, isLoadingPermissions, router]);

  const { data: trend } = trpc.analytics.getDashboardStatsTrend.useQuery(undefined, { staleTime: 5 * 60 * 1000 });
  const { data: stats, isLoading: isLoadingStats } = trpc.analytics.getDashboardStats.useQuery(undefined, { staleTime: 5 * 60 * 1000 });
  const { data: recentActivity, isLoading: isLoadingActivity } = trpc.analytics.getRecentActivity.useQuery(undefined, { staleTime: 60 * 1000 });
  const { data: dueTasks, isLoading: isLoadingTasks } = trpc.analytics.getDueTasks.useQuery(undefined, { staleTime: 5 * 60 * 1000 });
  
  const { data: churnIndicators, isLoading: isLoadingChurn } = trpc.agency.churnIndicators.useQuery(undefined, { 
    enabled: permissions?.viewClients !== "NONE" && (roleName === "owner" || roleName === "admin" || roleName === "Owner")
  });

  const currentMonthStr = new Date(new Date().setDate(1)).toISOString().split('T')[0].substring(0, 7); // e.g. '2024-05'
  const { data: profitSummary, isLoading: isLoadingProfit } = trpc.profitabilityV2.getMonthSummary.useQuery({ month: currentMonthStr }, { enabled: permissions?.viewProfitability });

  const currentMonthRevenue = profitSummary?.totalRevenue || 0;

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'commented': return <div className="p-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"><MessageSquare className="w-3 h-3" /></div>;
      case 'completed_task': return <div className="p-1.5 rounded-full bg-green-100 text-green-600"><CheckCircle className="w-3 h-3" /></div>;
      case 'created_task': return <div className="p-1.5 rounded-full bg-purple-100 text-purple-600"><Plus className="w-3 h-3" /></div>;
      default: return <div className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"><Activity className="w-3 h-3" /></div>;
    }
  };

  return (
    <div className="space-y-6">

      {/* ── Greeting Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-0.5 font-medium">
            Here&apos;s what&apos;s happening at your agency today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button variant="outline" className="gap-2 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 text-sm font-semibold h-9">
              <Calendar className="w-4 h-4" />
              This Month
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button className="bg-brand-blue hover:bg-blue-600 text-white gap-2 text-sm font-semibold h-9 shadow-lg shadow-brand-blue/25" asChild>
              <Link href="/projects">
                <Plus className="w-4 h-4" />
                New Project
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* ── AI Insight Strip (if AI insights exist) ── */}
      {(!permissions || permissions.viewAIInsights) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-start gap-3 p-4 rounded-2xl border"
          style={{
            background: "linear-gradient(135deg, rgba(37,99,235,0.05), rgba(6,182,212,0.05))",
            borderColor: "rgba(37,99,235,0.15)"
          }}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, repeatDelay: 3 }}
            className="w-9 h-9 rounded-xl bg-brand-blue/10 flex items-center justify-center shrink-0"
          >
            <Zap className="w-5 h-5 text-brand-blue" />
          </motion.div>
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                AI Insights available
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                We've analyzed your recent agency activity and identified some key trends.
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/ai-insights"
                className="text-xs font-bold text-brand-blue bg-brand-blue/10 hover:bg-brand-blue/20 px-3 py-2 rounded-xl transition-colors whitespace-nowrap inline-block"
              >
                View Insights  
              </Link>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* ── Stat Cards ── */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            show: !permissions || permissions.viewClients !== "NONE",
            icon: <Users className="w-5 h-5 text-brand-blue" />,
            iconBg: "bg-blue-50 dark:bg-blue-900/20",
            label: "Total Clients",
            value: isLoadingStats ? null : stats?.totalClients,
            sub: "+1 this month",
            trend: "+8%",
            trendUp: true,
            accent: "border-l-4 border-l-brand-blue",
          },
          {
            show: !permissions || permissions.viewTasks !== "NONE",
            icon: <FolderKanban className="w-5 h-5 text-brand-cyan" />,
            iconBg: "bg-cyan-50 dark:bg-cyan-900/20",
            label: "Open Tasks",
            value: isLoadingStats ? null : stats?.openTasks,
            sub: "across all projects",
            trend: isLoadingStats ? "—" : `${stats?.activeProjects ?? 0} projects`,
            trendUp: true,
            accent: "border-l-4 border-l-brand-cyan",
          },
          {
            show: !permissions || permissions.viewApprovals !== "NONE",
            icon: <CheckCircle className="w-5 h-5 text-purple-500" />,
            iconBg: "bg-purple-50 dark:bg-purple-900/20",
            label: "Pending Approvals",
            value: isLoadingStats ? null : stats?.pendingApprovals,
            sub: "awaiting review",
            trend: "needs attention",
            trendUp: false,
            accent: "border-l-4 border-l-purple-500",
          },
          {
            show: permissions?.viewProfitability,
            icon: <DollarSign className="w-5 h-5 text-brand-emerald" />,
            iconBg: "bg-emerald-50 dark:bg-emerald-900/20",
            label: "Monthly Revenue",
            value: isLoadingProfit ? null : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(currentMonthRevenue),
            sub: "this month so far",
            trend: "+5% vs last month",
            trendUp: true,
            accent: "border-l-4 border-l-brand-emerald",
          },
          {
            show: permissions?.viewLeads,
            icon: <UserPlus className="w-5 h-5 text-orange-500" />,
            iconBg: "bg-orange-50 dark:bg-orange-900/20",
            label: "Open Leads",
            value: isLoadingStats ? null : stats?.openLeads,
            sub: "in pipeline",
            trend: "active",
            trendUp: true,
            accent: "border-l-4 border-l-orange-500",
          },
        ]
          .filter(c => c.show)
          .map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, scale: 1.01 }}
            >
              <Card className={`bg-white dark:bg-slate-900 shadow-sm hover:shadow-lg hover:shadow-slate-100 dark:hover:shadow-black/20 transition-all duration-300 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden ${card.accent}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                      {card.icon}
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      card.trendUp
                        ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400"
                    }`}>
                      {card.trend}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                    {card.label}
                  </p>
                  <div className="text-[28px] font-black text-slate-900 dark:text-slate-50 tracking-tight leading-none mb-1">
                    {card.value === null ? (
                      <div className="h-7 w-16 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
                    ) : (
                      card.value
                    )}
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{card.sub}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
      </div>

      {/* ── Bottom Grid: Activity + Quick Actions + Tasks ── */}
      <div className="grid gap-5 lg:grid-cols-7">

        {/* Recent Activity — col-span 4 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="lg:col-span-4"
        >
          <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3 px-5 pt-5">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-50">Recent Activity</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">Latest actions across your agency</p>
              </div>
              <Button variant="ghost" size="sm" className="text-brand-blue text-xs font-semibold h-7 px-3" asChild>
                <Link href="/projects">View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="space-y-1">
                {isLoadingActivity ? (
                  [...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-3/4" />
                        <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-1/3" />
                      </div>
                    </div>
                  ))
                ) : recentActivity?.length === 0 ? (
                  <div className="text-center py-10">
                    <Activity className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-sm text-slate-400 font-medium">No recent activity</p>
                    <p className="text-xs text-slate-300 dark:text-slate-600 mt-1">Activity will appear here as your team works</p>
                  </div>
                ) : (
                  recentActivity?.map((log, i) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-default group"
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        log.action_type === "completed_task"
                          ? "bg-emerald-50 dark:bg-emerald-900/20"
                          : log.action_type === "commented"
                          ? "bg-blue-50 dark:bg-blue-900/20"
                          : log.action_type === "created_task"
                          ? "bg-purple-50 dark:bg-purple-900/20"
                          : "bg-slate-100 dark:bg-slate-800"
                      }`}>
                        {getActivityIcon(log.action_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {log.user.name}
                          </span>{" "}
                          {log.description}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(log.created_at || "").toLocaleString("en-IN", {
                            month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
                          })}
                        </p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column — col-span 3 */}
        <div className="lg:col-span-3 flex flex-col gap-5">

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl">
              <CardHeader className="pb-3 px-5 pt-5">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-50">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { href: "/clients", icon: <UserPlus className="w-5 h-5 text-brand-blue" />, bg: "bg-blue-50 dark:bg-blue-900/20", label: "Add Client" },
                    { href: "/projects", icon: <CheckCircle className="w-5 h-5 text-brand-emerald" />, bg: "bg-emerald-50 dark:bg-emerald-900/20", label: "Create Task" },
                    { href: "/reports", icon: <FileText className="w-5 h-5 text-purple-500" />, bg: "bg-purple-50 dark:bg-purple-900/20", label: "Gen Report" },
                    { href: "/approvals", icon: <TrendingUp className="w-5 h-5 text-brand-cyan" />, bg: "bg-cyan-50 dark:bg-cyan-900/20", label: "Approvals" },
                  ].map((action, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.04, y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    >
                      <Link
                        href={action.href}
                        className="flex flex-col items-center gap-2.5 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-200"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.bg}`}>
                          {action.icon}
                        </div>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 text-center">
                          {action.label}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* At Risk Clients Widget */}
          {churnIndicators && churnIndicators.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
            >
              <Card className="bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900 shadow-sm rounded-2xl overflow-hidden">
                <div className="bg-red-50 dark:bg-red-900/20 px-5 py-3 border-b border-red-100 dark:border-red-900/50 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <CardTitle className="text-sm font-bold text-red-900 dark:text-red-100">At-Risk Clients</CardTitle>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400">
                    Needs Attention
                  </span>
                </div>
                <CardContent className="p-0 max-h-[240px] overflow-y-auto">
                  {churnIndicators.map((item: any) => (
                    <div key={item.client.id} className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="min-w-0 pr-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.client.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">Health Score: <span className="font-bold text-red-600">{item.healthScore}</span>/100</p>
                      </div>
                      <Button variant="outline" size="sm" className="h-7 text-xs font-semibold whitespace-nowrap px-3 shadow-sm border-slate-200 dark:border-slate-700" asChild>
                        <Link href={`/clients/${item.client.id}`}>View</Link>
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Tasks Due Today */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.48 }}
            className="flex-1"
          >
            <Card className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-3 px-5 pt-5">
                <div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-50">Due Soon</CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">Next 5 upcoming tasks</p>
                </div>
                <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full">
                  {isLoadingTasks ? "..." : `${dueTasks?.length ?? 0} tasks`}
                </span>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="space-y-2">
                  {isLoadingTasks ? (
                    [...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
                        <div className="w-4 h-4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="w-12 h-5 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse" />
                      </div>
                    ))
                  ) : dueTasks && dueTasks.length > 0 ? (
                    dueTasks.map((task, i) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.06 }}
                        whileHover={{ x: 2 }}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-default group"
                      >
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded-md border-slate-300 dark:border-slate-600 text-brand-blue focus:ring-brand-blue/20 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-brand-blue transition-colors">
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{task.project.name}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${
                          task.priority === "High"
                            ? "bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400"
                            : task.priority === "Medium"
                            ? "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400"
                            : "bg-blue-50 dark:bg-blue-900/20 text-brand-blue"
                        }`}>
                          {task.priority}
                        </span>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="w-7 h-7 text-brand-emerald/40 mx-auto mb-2" />
                      <p className="text-sm text-slate-400 font-medium">All clear!</p>
                      <p className="text-xs text-slate-300 dark:text-slate-600 mt-0.5">No urgent tasks right now</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
