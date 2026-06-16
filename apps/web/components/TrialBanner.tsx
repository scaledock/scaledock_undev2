"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export function TrialBanner() {
  const [statusData, setStatusData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/billing/status")
      .then((res) => res.json())
      .then((data) => setStatusData(data))
      .catch(console.error);
  }, []);

  if (!statusData) return null;

  // If billing is not active, we hide the banner entirely
  if (statusData.message === 'Billing not yet active') {
    return null;
  }

  const { plan, status, trialEndsAt } = statusData;

  if (plan === 'trial' && trialEndsAt) {
    const daysLeft = Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft > 0 && daysLeft <= 14) {
      return (
        <div className="bg-amber-100 dark:bg-amber-900/40 border-b border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-4 py-2 flex items-center justify-center text-sm font-medium">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>You have {daysLeft} days left in your free trial.</span>
          <Link href="/upgrade" className="ml-3 font-bold underline hover:text-amber-700 dark:hover:text-amber-100">
            Upgrade Now
          </Link>
        </div>
      );
    } else if (daysLeft <= 0) {
      return (
        <div className="bg-red-100 dark:bg-red-900/40 border-b border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 px-4 py-2 flex items-center justify-center text-sm font-medium">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>Your free trial has expired.</span>
          <Link href="/upgrade" className="ml-3 font-bold underline hover:text-red-700 dark:hover:text-red-100">
            Upgrade to restore access
          </Link>
        </div>
      );
    }
  }

  return null;
}
