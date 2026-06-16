"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Building2, Palette, Users, Shield, Puzzle, CreditCard, LayoutTemplate, Bell } from "lucide-react";

import { useRouter } from "next/navigation";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { useEffect } from "react";
import { UserCircle } from "lucide-react";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { permissions, isLoading, roleName } = usePermissions();

  const settingsNav = [
    { name: "My Profile", href: "/settings/my-profile", icon: UserCircle, show: true },
    { name: "Agency Profile", href: "/settings/profile", icon: Building2, show: roleName === "owner" || roleName === "admin" },
    { name: "Branding", href: "/settings/branding", icon: Palette, show: roleName === "owner" || roleName === "admin" },
    { name: "Team Members", href: "/settings/team", icon: Users, show: roleName === "owner" || roleName === "admin" },
    { name: "Services", href: "/settings/services", icon: LayoutTemplate, show: roleName === "owner" || roleName === "admin" },
    { name: "Integrations", href: "/settings/integrations", icon: Puzzle, show: roleName === "owner" || roleName === "admin" },
    { name: "Billing", href: "/settings/billing", icon: CreditCard, show: roleName === "owner" },
    { name: "Notifications", href: "/settings/notifications", icon: Bell, show: true },
  ];

  const visibleNav = settingsNav.filter(n => n.show);

  useEffect(() => {
    if (isLoading) return;
    
    // Check if current path is allowed
    const currentTab = settingsNav.find(n => pathname.startsWith(n.href));
    
    // Special rule: If they access /settings exactly, redirect to their first available tab
    if (pathname === "/settings") {
      if (visibleNav.length > 0) {
        router.replace(visibleNav[0].href);
      } else {
        router.replace("/dashboard");
      }
      return;
    }

    if (currentTab && !currentTab.show) {
      router.replace("/dashboard");
    }
  }, [pathname, permissions, isLoading, router]);

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading settings...</div>;
  }

  return (
    <div className="max-w-[1400px] mx-auto p-4 sm:p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Settings</h1>
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-[250px] lg:w-[280px] shrink-0">
          <nav className="flex flex-col gap-1">
            {visibleNav.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 hover:text-slate-900 dark:text-slate-50"
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400")} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </aside>
        
        <main className="flex-1 bg-white dark:bg-[#0F172A] md:bg-transparent min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
