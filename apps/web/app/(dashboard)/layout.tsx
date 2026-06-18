"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { trpc } from "@/lib/trpc/client";
import { motion, AnimatePresence } from "framer-motion";
import { useUserRole } from "@/hooks/use-user-role";
import { PermissionsProvider, usePermissions } from "@/components/providers/PermissionsProvider";
import { 
  LayoutDashboard, 
  Users, 
  FolderKanban, 
  CheckSquare, 
  LineChart, 
  Settings, 
  Bell,
  Folder,
  MessageSquare,
  Search, 
  Grid3X3, 
  Briefcase,
  UserPlus,
  Zap,
  TrendingUp,
  CircleDollarSign,
  ChevronLeft,
  Plus,
  Menu
} from "lucide-react";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

import { useState, useEffect } from "react";
import { NotificationsPopover } from "@/components/NotificationsPopover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GlobalSearch } from "@/components/GlobalSearch";
import { TrialBanner } from "@/components/TrialBanner";
import { TwoFactorBanner } from "@/components/auth/TwoFactorBanner";
import { DashboardFooter } from "@/components/dashboard/DashboardFooter";

function Sidebar() {
  const pathname = usePathname();
  const { permissions, roleName, isLoading } = usePermissions();
  const { role } = useUserRole();
  const { data: agency } = trpc.agency.get.useQuery(undefined, { enabled: !isLoading });
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path: string) =>
    pathname === path || (path !== "/dashboard" && pathname.startsWith(path));

  const NavItem = ({
    href, icon, label, badge, badgeColor = "blue"
  }: {
    href: string;
    icon: React.ReactNode;
    label: string;
    badge?: string | number;
    badgeColor?: "blue" | "orange" | "cyan" | "emerald";
  }) => {
    const active = isActive(href);
    const badgeClasses = {
      blue: "bg-blue-600 text-white",
      orange: "bg-amber-500 text-white",
      cyan: "bg-cyan-500 text-white",
      emerald: "bg-emerald-500 text-white",
    };

    return (
      <motion.div whileHover={{ x: 2 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
        <Link
          href={href}
          className={`relative flex items-center ${collapsed ? "justify-center w-11 h-11 mx-auto p-0" : "gap-3 px-3 py-2.5"} rounded-xl text-sm font-medium transition-all duration-200 group ${
            active
              ? "bg-brand-blue/15 text-white border border-brand-blue/20"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          {/* Active left bar */}
          {active && (
            <motion.div
              layoutId="activeBar"
              className={`absolute top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full ${collapsed ? "-left-[14px]" : "-left-4"}`}
              style={{ background: "linear-gradient(180deg, #2563EB, #06B6D4)" }}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          )}

          {/* Icon container */}
          <div className={`w-[30px] h-[30px] rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 ${
            active ? "bg-brand-blue/25" : "group-hover:bg-white/8"
          }`}>
            {icon}
          </div>

          {/* Label */}
          {!collapsed && <span className="truncate flex-1">{label}</span>}

          {/* Badge */}
          {!collapsed && badge !== undefined && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${badgeClasses[badgeColor]}`}>
              {badge}
            </span>
          )}
        </Link>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <aside className="w-[220px] bg-[#0A1128] flex flex-col border-r border-white/5 shrink-0">
        <div className="p-5 border-b border-white/5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-blue/20 animate-pulse shrink-0" />
          <div className="h-4 w-24 bg-white/10 rounded animate-pulse" />
        </div>
      </aside>
    );
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 220 }}
      transition={{ type: "spring", stiffness: 400, damping: 40 }}
      className="bg-[#0A1128] flex flex-col border-r border-white/5 shrink-0 relative z-20 h-full w-[220px]"
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-16 -left-16 w-48 h-48 bg-brand-blue/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-brand-cyan/5 rounded-full blur-3xl" />
      </div>

      {/* Hide collapse toggle on mobile */}
      <div className="hidden md:block">
      {/* Collapse toggle (Floating) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[26px] w-6 h-6 rounded-full bg-[#0A1128] border border-white/10 hover:bg-white/10 flex items-center justify-center transition-colors shadow-lg shadow-black/40 z-50"
      >
        <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronLeft className="w-3.5 h-3.5 text-slate-400 hover:text-slate-200" />
        </motion.div>
      </motion.button>
      </div>

      {/* Logo */}
      <div className={`p-5 border-b border-white/5 flex items-center relative z-10 h-[76px] ${collapsed ? "justify-center px-0" : "gap-3"}`}>
        <motion.div
          whileHover={{ rotate: 8, scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-brand-blue/30"
          style={{ background: "linear-gradient(135deg, #2563EB, #06B6D4)" }}
        >
          {agency?.logo_url ? (
            <img src={agency.logo_url} alt="Logo" className="w-9 h-9 rounded-xl object-cover" />
          ) : (
            <span className="text-white text-sm font-black">SD</span>
          )}
        </motion.div>

        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="min-w-0"
            >
              <p className="text-white font-bold text-[15px] truncate leading-tight">
                {agency?.name || "ScaleDock"}
              </p>
              <p className="text-[10px] text-slate-500 font-bold tracking-[0.12em] uppercase mt-0.5">
                Agency OS
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide relative z-10">

        {/* Section: Main */}
        {!collapsed && (
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.14em] px-3 mb-2">
            Main
          </p>
        )}

        <NavItem href="/dashboard" label="Dashboard"
          icon={<LayoutDashboard className="w-4 h-4" />}
        />
        {(!permissions || permissions.viewClients !== "NONE") && (
          <NavItem href="/clients" label="Clients"
            icon={<Users className="w-4 h-4" />}
          />
        )}
        {(!permissions || permissions.viewProjects !== "NONE") && (
          <NavItem href="/projects" label="Projects"
            icon={<FolderKanban className="w-4 h-4" />}
          />
        )}
        <NavItem href="/tasks" label="Tasks"
          icon={<CheckSquare className="w-4 h-4" />}
        />
        <NavItem href="/approvals" label="Approvals"
          icon={<CheckSquare className="w-4 h-4" />}
        />
        {(!permissions || permissions.viewReports !== "NONE") && (
          <NavItem href="/reports" label="Reports"
            icon={<LineChart className="w-4 h-4" />}
          />
        )}

        {/* Section: Growth */}
        {(!collapsed && (!permissions || permissions.viewLeads || permissions.viewAIInsights || roleName === "owner" || roleName === "admin" || roleName === "Owner")) && (
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.14em] px-3 pt-4 pb-2">
            Growth
          </p>
        )}
        {(!permissions || permissions.viewLeads || permissions.viewAIInsights || roleName === "owner" || roleName === "admin" || roleName === "Owner") && <div className="pt-2" />}

        {(!permissions || permissions.viewLeads) && (
          <NavItem href="/leads" label="Leads"
            icon={<UserPlus className="w-4 h-4" />}
          />
        )}
        {(!permissions || permissions.viewAIInsights) && (
          <NavItem href="/ai-insights" label="AI Insights"
            icon={<Zap className="w-4 h-4" />}
            badge="AI" badgeColor="cyan"
          />
        )}
        {(roleName === "owner" || roleName === "admin" || roleName === "Owner") && (
          <NavItem href="/profitability" label="Profitability"
            icon={<CircleDollarSign className="w-4 h-4" />}
          />
        )}
      </nav>

      {/* Bottom: Settings + User */}
      <div className="p-3 border-t border-white/5 space-y-1 relative z-10">
        <NavItem href="/settings" label="Settings" icon={<Settings className="w-4 h-4" />} />

        <div className={`flex items-center ${collapsed ? "justify-center w-11 h-11 mx-auto p-0" : "gap-3 px-3 py-2.5"} rounded-xl bg-white/4 border border-white/6 mt-1`}>
          <div className="shrink-0 flex items-center justify-center">
            <UserButton />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden"
              >
                <p className="text-sm font-semibold text-slate-200 truncate leading-tight">My Account</p>
                {role && (
                  <span className={`inline-block px-1.5 py-[1px] rounded text-[9px] font-bold border mt-1 tracking-wider uppercase ${
                    role === 'owner' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                    role === 'admin' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                    role === 'project_manager' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                    role === 'client' ? 'bg-teal-500/20 text-teal-400 border-teal-500/30' :
                    'bg-slate-500/20 text-slate-400 border-slate-500/30'
                  }`}>
                    {role.replace('_', ' ')}
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const getPageTitle = () => {
    if (pathname === '/dashboard') return "Dashboard";
    if (pathname.includes('/clients')) return "Clients";
    if (pathname.includes('/projects')) return "Projects";
    if (pathname.includes('/approvals')) return "Approvals";
    if (pathname.includes('/reports')) return "Reports";
    if (pathname.includes('/leads')) return "Leads";
    if (pathname.includes('/ai-insights')) return "AI Insights";
    if (pathname.includes('/profitability')) return "Profitability";
    if (pathname.includes('/settings')) return "Settings";
    return "Dashboard";
  };

  const { data: userStatus, isLoading } = trpc.onboarding.checkUserStatus.useQuery();

  useEffect(() => {
    if (!isLoading) {
      if (userStatus?.onboarded === false) {
        router.push('/onboarding');
      } else if (userStatus?.role === 'client') {
        router.push('/portal');
      }
    }
  }, [isLoading, userStatus, router]);

  if (!isLoading && (userStatus?.onboarded === false || userStatus?.role === 'client')) {
    return null; // Don't render dashboard while redirecting
  }

  return (
    <PermissionsProvider>
      <div className="flex h-screen bg-slate-50 dark:bg-[#0B1120] overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex h-full">
          <Sidebar />
        </div>

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden w-full">
          <TwoFactorBanner />
          <TrialBanner />
          
          <header className="h-[56px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 z-10 shrink-0 shadow-sm shadow-slate-100/50 dark:shadow-black/20">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Trigger */}
              <div className="md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="-ml-2">
                      <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-[220px] bg-[#0A1128] border-r-0 border-white/10">
                    <Sidebar />
                  </SheetContent>
                </Sheet>
              </div>

              {/* Greeting or breadcrumb */}
              <div>
                <h1 className="text-[15px] font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-none">
                  {getPageTitle()}
                </h1>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-none hidden sm:block">
                  {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Search */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsSearchOpen(true)}
                className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-400 hover:border-slate-200 dark:hover:border-slate-600 transition-all w-44"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search...</span>
                <kbd className="ml-auto text-[10px] bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded px-1.5 py-0.5 font-mono text-slate-400">⌘K</kbd>
              </motion.button>

              {/* Notifications */}
              <NotificationsPopover />

              {/* Theme */}
              <ThemeToggle />

              {/* New Project CTA */}
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Button
                  className="bg-brand-blue hover:bg-blue-600 text-white text-xs font-bold px-4 py-2 h-8 rounded-xl shadow-md shadow-brand-blue/25 gap-1.5"
                  asChild
                >
                  <Link href="/projects">
                    <Plus className="w-3.5 h-3.5" />
                    New Project
                  </Link>
                </Button>
              </motion.div>
            </div>
          </header>

          <GlobalSearch open={isSearchOpen} onOpenChange={setIsSearchOpen} />

          {/* Page Content with animated page transitions */}
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 overflow-auto p-6 lg:p-8 flex flex-col"
          >
            <div className="max-w-7xl mx-auto w-full flex-1">
              {children}
            </div>
            <DashboardFooter />
          </motion.div>
        </main>
      </div>
    </PermissionsProvider>
  );
}
