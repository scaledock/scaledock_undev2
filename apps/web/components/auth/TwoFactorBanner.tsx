"use client";

import { trpc } from "@/lib/trpc/client";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function TwoFactorBanner() {
  const { data: userStatus, isLoading } = trpc.onboarding.checkUserStatus.useQuery();
  const pathname = usePathname();

  if (isLoading || !userStatus) return null;

  const { role, twoFactorEnabled, mustEnable2faBy } = userStatus;

  // Only for owners and admins
  if (role !== "owner" && role !== "admin") return null;

  // If already enabled, don't show
  if (twoFactorEnabled) return null;

  if (!mustEnable2faBy) return null;

  const daysLeft = Math.ceil((new Date(mustEnable2faBy).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  if (daysLeft <= 0) {
    // Hard block
    // Only allow them to see the banner over the app, or redirect to settings/profile
    if (pathname.includes("/settings/profile") || pathname.includes("/settings/my-profile")) {
      return (
        <div className="bg-red-600 border-b border-red-800 text-white px-4 py-3 flex flex-col items-center justify-center text-sm font-bold w-full">
          <span>You must enable Two-Factor Authentication below before you can access the rest of the application.</span>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-white">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-3xl font-bold mb-2">Security Requirement</h2>
        <p className="text-lg text-slate-300 mb-6 max-w-md text-center">
          Your 14-day grace period to enable Two-Factor Authentication has expired. You must enable it to regain access to the dashboard.
        </p>
        <Link href="/settings/my-profile" className="bg-brand-blue hover:bg-blue-600 px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-colors">
          Enable 2FA Now
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-red-100 dark:bg-red-900/40 border-b border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 px-4 py-2 flex items-center justify-center text-sm font-medium z-50 shrink-0">
      <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
      <span>Action Required: You must enable Two-Factor Authentication within {daysLeft} days to keep your account secure.</span>
      <Link href="/settings/my-profile" className="ml-3 font-bold underline hover:text-red-700 dark:hover:text-red-100">
        Enable 2FA Now
      </Link>
    </div>
  );
}
