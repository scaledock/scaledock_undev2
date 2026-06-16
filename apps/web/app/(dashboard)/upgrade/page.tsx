import { BILLING_ENABLED } from "@/lib/planLimits";
import UpgradeClient from "./UpgradeClient";

export default function UpgradePage() {
  return (
    <div className="p-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Upgrade Your Plan</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl mx-auto">
          Choose the right plan for your agency. Unlock powerful features to scale your business.
        </p>
      </div>

      <UpgradeClient billingEnabled={BILLING_ENABLED} />
    </div>
  );
}
