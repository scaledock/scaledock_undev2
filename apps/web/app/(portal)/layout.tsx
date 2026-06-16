"use client";

import { UserButton } from "@clerk/nextjs";
import { Bell, BarChart2, CheckSquare, Folder, MessageSquare, Settings, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationsPopover } from "@/components/NotificationsPopover";
import { trpc } from "@/lib/trpc/client";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import Image from "next/image";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: userStatus, isLoading } = trpc.onboarding.checkUserStatus.useQuery();
  const { data: portalData } = trpc.portal.getClientDashboard.useQuery(undefined, {
    enabled: !!userStatus && userStatus.role === 'client',
  });

  useEffect(() => {
    if (!isLoading) {
      if (userStatus?.onboarded === false) {
        router.push('/onboarding');
      } else if (userStatus && userStatus.role !== 'client') {
        router.push('/dashboard');
      }
    }
  }, [isLoading, userStatus, router]);

  if (!isLoading && (userStatus?.onboarded === false || (userStatus && userStatus.role !== 'client'))) {
    return null;
  }

  const primaryColor = portalData?.agency?.primary_color || "#3b82f6";
  const agencyName = portalData?.agency?.name || "ScaleDock";
  const logoUrl = portalData?.agency?.logo_url;

  const navItems = [
    { name: "Reports", href: "/portal", icon: BarChart2 },
    { name: "Approvals", href: "/portal/approvals", icon: CheckSquare, badge: portalData?.pendingApprovals?.length || 0 },
    { name: "Files", href: "/portal/files", icon: Folder },
    { name: "Comments", href: "/portal/comments", icon: MessageSquare },
  ];

  // Map route to header title
  const getPageTitle = () => {
    if (pathname === '/portal') return "Performance Reports";
    if (pathname.includes('/approvals')) return "Approvals";
    if (pathname.includes('/files')) return "Files";
    if (pathname.includes('/comments')) return "Comments";
    if (pathname.includes('/settings')) return "Settings";
    return "Dashboard";
  };

  const SidebarContent = (
    <aside className="w-[280px] bg-[#0A1128] flex flex-col border-r border-slate-800/50 shrink-0 z-20 relative h-full">
      {/* Subtle gradient overlay for premium feel */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
      
      <div className="p-8 relative z-10 flex flex-col items-center justify-center border-b border-white/5">
        {logoUrl ? (
          <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/10 shadow-xl mb-3">
            <img src={logoUrl} alt={agencyName} width={140} height={45} className="object-contain" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mb-2">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border border-white/10" 
              style={{ background: `linear-gradient(135deg, ${primaryColor}, #1e3a8a)` }}
            >
              <span className="text-white text-xl font-black tracking-tight">{agencyName.substring(0, 2).toUpperCase()}</span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight text-center">{agencyName}</h2>
          </div>
        )}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 mt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <p className="text-[9px] uppercase tracking-widest text-slate-300 font-bold">Client Portal</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto relative z-10">
        <div className="px-3 mb-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Main Menu</p>
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                isActive ? 'text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {isActive && (
                <div className="absolute inset-0 opacity-20" style={{ backgroundColor: primaryColor }} />
              )}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full" style={{ backgroundColor: primaryColor }} />
              )}
              <div className="flex items-center gap-3 relative z-10">
                <item.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>{item.name}</span>
              </div>
              {item.badge && item.badge > 0 && (
                <span className="relative z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center justify-center min-w-[20px]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 space-y-2 relative z-10 bg-black/20 shrink-0">
        <Link 
          href="/portal/settings"
          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
            pathname === '/portal/settings' ? 'text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          {pathname === '/portal/settings' && (
            <div className="absolute inset-0 opacity-20" style={{ backgroundColor: primaryColor }} />
          )}
          {pathname === '/portal/settings' && (
            <div className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full" style={{ backgroundColor: primaryColor }} />
          )}
          <Settings className={`w-5 h-5 transition-colors relative z-10 ${pathname === '/portal/settings' ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
          <span className={`text-sm relative z-10 ${pathname === '/portal/settings' ? 'font-semibold' : 'font-medium'}`}>Settings</span>
        </Link>
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/5 text-white hover:bg-white/10 transition-colors">
          <UserButton appearance={{ elements: { userButtonAvatarBox: "w-8 h-8 rounded-lg shadow-sm" } }} />
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold truncate text-slate-200">My Account</p>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div 
      className="flex h-[100dvh] bg-slate-50 dark:bg-[#020817] font-sans overflow-hidden"
      style={{ '--portal-brand-color': primaryColor } as React.CSSProperties}
    >
      
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        {SidebarContent}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative w-full">
        {/* Glow effect in top right for premium feel */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/4" />
        
        {/* Top Header */}
        <header className="h-[72px] bg-white/80 dark:bg-[#020817]/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-8 z-10 border-b border-slate-200 dark:border-slate-800/60 sticky top-0 shrink-0">
          <div className="flex items-center gap-3 max-w-xl">
            {/* Mobile Menu Trigger */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="-ml-2">
                    <Menu className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-[280px] bg-[#0A1128] border-r-0">
                  {SidebarContent}
                </SheetContent>
              </Sheet>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">{getPageTitle()}</h1>
          </div>
          
          <div className="flex items-center gap-5">
            <NotificationsPopover />
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <ThemeToggle />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-8 relative z-0">
          <div className="max-w-[1400px] mx-auto w-full">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
}
