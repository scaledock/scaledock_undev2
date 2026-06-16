"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Sparkles, AlertCircle } from "lucide-react";
import Script from "next/script";
import { PLANS, PlanType } from "@/lib/planLimits";

export default function UpgradeClient({ billingEnabled }: { billingEnabled: boolean }) {
  const { data: agency, isLoading, refetch } = trpc.agency.get.useQuery();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const handleUpgrade = async (planId: PlanType, amount: number) => {
    if (!billingEnabled) {
      alert("Billing is not yet active. Coming soon!");
      return;
    }

    try {
      setIsProcessing(planId);
      
      const res = await fetch("/api/billing/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const orderData = await res.json();

      if (!res.ok) {
        throw new Error(orderData.error || orderData.message || "Failed to create subscription");
      }

      // Normally we'd open Razorpay checkout here using subscription ID
      const options = {
        key: orderData.keyId || "",
        subscription_id: orderData.subscriptionId,
        name: "ScaleDock",
        description: `Upgrade to ${PLANS[planId].name} Plan`,
        handler: async function (response: any) {
          alert(`Successfully upgraded to ${PLANS[planId].name}!`);
          refetch();
        },
        prefill: {
          name: agency?.name,
          email: agency?.support_email || "",
        },
        theme: {
          color: "#2563eb",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        alert("Payment failed: " + response.error.description);
      });
      rzp.open();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsProcessing(null);
    }
  };

  if (isLoading) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500" /></div>;

  const currentPlan = (agency?.plan || "trial").toLowerCase() as PlanType;

  return (
    <div className="max-w-5xl mx-auto">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      {!billingEnabled && (
        <div className="mb-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 rounded-lg p-4 flex items-start text-blue-800 dark:text-blue-400">
          <Sparkles className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-900 dark:text-blue-300">Unlimited Free Access</h4>
            <p className="text-sm mt-1">ScaleDock is currently in early access. Enjoy all Elite features for free without any limits!</p>
          </div>
        </div>
      )}

      {/* Pricing Table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {(["starter", "pro", "elite"] as PlanType[]).map((planKey) => {
          const plan = PLANS[planKey];
          const isCurrent = currentPlan === planKey;
          const isPro = planKey === "pro";

          return (
            <div key={planKey} className={`bg-white dark:bg-[#0F172A] rounded-2xl border ${isCurrent || isPro ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-200 dark:border-slate-800"} p-8 shadow-sm flex flex-col relative ${isPro ? "transform md:-translate-y-4 shadow-md" : ""}`}>
              {isCurrent && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-800 text-white px-3 py-1 rounded-full text-xs font-semibold">
                  Current Plan
                </div>
              )}
              {!isCurrent && isPro && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-lg">
                  <Sparkles className="w-3 h-3 mr-1" /> Most Popular
                </div>
              )}
              
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">{plan.name}</h3>
              
              <div className="my-6">
                <span className="text-4xl font-bold text-slate-900 dark:text-slate-50">₹{(plan.priceINR).toLocaleString()}</span>
                <span className="text-slate-500 dark:text-slate-400">/mo</span>
              </div>
              
              <ul className="space-y-4 flex-1 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start text-sm text-slate-700 dark:text-slate-200">
                    <Check className={`w-5 h-5 mr-3 flex-shrink-0 ${isPro ? "text-blue-500" : "text-green-500"}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button 
                className={`w-full ${isPro ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}`} 
                variant={isCurrent ? "outline" : (isPro ? "default" : "secondary")}
                disabled={isCurrent || isProcessing === planKey || !billingEnabled}
                onClick={() => handleUpgrade(planKey, plan.priceINR)}
              >
                {isProcessing === planKey ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {isCurrent ? "Current Plan" : (!billingEnabled ? "Coming Soon" : `Upgrade to ${plan.name}`)}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
