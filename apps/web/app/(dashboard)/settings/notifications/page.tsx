import { NotificationSettings } from "@/components/NotificationSettings";

export default function NotificationsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Notification Preferences</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage how and when you receive notifications from ScaleDock.
        </p>
      </div>

      <NotificationSettings />
    </div>
  );
}
