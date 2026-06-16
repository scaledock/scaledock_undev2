"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { Switch } from "@/components/ui/switch";
import { Bell, Mail, Smartphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const NOTIFICATION_EVENTS = [
  { id: "task_assigned", label: "Task Assigned", description: "When you are assigned to a new task." },
  { id: "task_status", label: "Task Status Updated", description: "When a task you are assigned to changes status." },
  { id: "task_comment", label: "Task Comment", description: "When someone comments on a task you are assigned to." },
  { id: "task_due", label: "Task Due Soon", description: "When a task you are assigned to is due in 24 hours." },
  { id: "project_created", label: "Project Created", description: "When a new project is created." },
  { id: "approval_submitted", label: "Approval Submitted", description: "When an approval is ready for your review." },
  { id: "approval_approved", label: "Approval Granted", description: "When an approval is granted." },
  { id: "approval_changes", label: "Approval Changes Requested", description: "When changes are requested on an approval." },
  { id: "approval_comment", label: "Approval Comment", description: "When a comment is added to an approval." },
];

export function NotificationSettings() {
  const { toast } = useToast();
  const { data: preferences, refetch, isLoading } = trpc.tasks.getNotificationPreferences.useQuery();
  const updatePreference = trpc.tasks.updateNotificationPreference.useMutation({
    onSuccess: () => {
      toast({ title: "Preferences saved" });
      refetch();
    },
    onError: () => {
      toast({ title: "Failed to save preferences", variant: "destructive" });
    }
  });

  if (isLoading) {
    return <div className="p-8 text-slate-500 animate-pulse">Loading preferences...</div>;
  }

  const getPref = (eventId: string) => {
    const pref = preferences?.find(p => p.event_type === eventId);
    return pref ? pref.email_enabled : true; // Default true
  };

  const handleToggle = (eventId: string, currentVal: boolean) => {
    updatePreference.mutate({ eventType: eventId, emailEnabled: !currentVal });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <Mail className="w-5 h-5 text-brand-blue" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Email Notifications</h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose which events you want to receive emails for. In-app notifications will always be active.
          </p>
        </div>
        
        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
          {NOTIFICATION_EVENTS.map(event => {
            const isEnabled = getPref(event.id);
            return (
              <div key={event.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{event.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{event.description}</p>
                </div>
                <Switch 
                  checked={isEnabled} 
                  onCheckedChange={() => handleToggle(event.id, isEnabled)} 
                  disabled={updatePreference.isPending}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
