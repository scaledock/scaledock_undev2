"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { User, Bell, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const { data, isLoading } = trpc.portal.getClientDashboard.useQuery();
  const { data: prefs, isLoading: isPrefsLoading, refetch: refetchPrefs } = trpc.portal.getNotificationPreferences.useQuery();
  
  const updatePrefsMutation = trpc.portal.updateNotificationPreferences.useMutation({
    onSuccess: () => {
      toast({ title: "Success", description: "Preferences saved successfully!" });
      refetchPrefs();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save preferences.", variant: "destructive" });
    }
  });

  const handleToggle = (key: string, checked: boolean) => {
    if (!prefs) return;
    updatePrefsMutation.mutate({
      newApprovalRequest: key === 'newApprovalRequest' ? checked : prefs.newApprovalRequest,
      approvalStatusChanged: key === 'approvalStatusChanged' ? checked : prefs.approvalStatusChanged,
      newReportAvailable: key === 'newReportAvailable' ? checked : prefs.newReportAvailable,
      newFileUploaded: key === 'newFileUploaded' ? checked : prefs.newFileUploaded,
      taskDeadlineReminder: key === 'taskDeadlineReminder' ? checked : prefs.taskDeadlineReminder,
      weeklyDigest: key === 'weeklyDigest' ? checked : prefs.weeklyDigest,
    });
  };

  if (isLoading || isPrefsLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );
  }

  const primaryColor = data?.agency?.primary_color || "#3b82f6";
  const client = data?.client;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your profile and notification preferences.</p>
      </div>

      <div className="grid gap-8">
        {/* Profile Card */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-[#0F172A] border-b border-slate-100 dark:border-slate-800 pb-4">
            <CardTitle className="text-lg flex items-center gap-2 text-slate-900 dark:text-slate-50">
              <User className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              My Profile
            </CardTitle>
            <CardDescription>Your contact information as registered with the agency.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="company" className="text-slate-500 dark:text-slate-400">Company Name</Label>
                <Input id="company" value={client?.name || ""} readOnly className="bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-50 focus-visible:ring-0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-slate-500 dark:text-slate-400">Contact Name</Label>
                <Input id="name" value={client?.contactName || ""} readOnly className="bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-50 focus-visible:ring-0" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email" className="text-slate-500 dark:text-slate-400">Email Address</Label>
                <Input id="email" type="email" value={client?.contactEmail || ""} readOnly className="bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-50 focus-visible:ring-0" />
              </div>
              <p className="text-xs text-slate-400">
                To update your profile information, please contact your account manager.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications Card */}
        <Card className="dark:bg-[#0F172A] border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-[#0F172A] border-b border-slate-100 dark:border-slate-800 pb-4">
            <CardTitle className="text-lg flex items-center gap-2 text-slate-900 dark:text-slate-50">
              <Bell className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              Notification Preferences
            </CardTitle>
            <CardDescription>Choose what updates you want to receive via email.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-medium text-slate-900 dark:text-slate-50">New Approvals</Label>
                <p className="text-sm text-slate-500 dark:text-slate-400">Receive an email when a new deliverable requires your approval.</p>
              </div>
              <Switch 
                checked={prefs?.newApprovalRequest} 
                onCheckedChange={(c) => handleToggle('newApprovalRequest', c)}
                disabled={updatePrefsMutation.isPending}
                style={{ backgroundColor: prefs?.newApprovalRequest ? primaryColor : undefined }} 
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-medium text-slate-900 dark:text-slate-50">Approval Updates</Label>
                <p className="text-sm text-slate-500 dark:text-slate-400">Get notified when approval statuses change.</p>
              </div>
              <Switch 
                checked={prefs?.approvalStatusChanged} 
                onCheckedChange={(c) => handleToggle('approvalStatusChanged', c)}
                disabled={updatePrefsMutation.isPending}
                style={{ backgroundColor: prefs?.approvalStatusChanged ? primaryColor : undefined }} 
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-medium text-slate-900 dark:text-slate-50">New Reports</Label>
                <p className="text-sm text-slate-500 dark:text-slate-400">Receive an email when a new performance report is available.</p>
              </div>
              <Switch 
                checked={prefs?.newReportAvailable} 
                onCheckedChange={(c) => handleToggle('newReportAvailable', c)}
                disabled={updatePrefsMutation.isPending}
                style={{ backgroundColor: prefs?.newReportAvailable ? primaryColor : undefined }} 
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-medium text-slate-900 dark:text-slate-50">File Uploads</Label>
                <p className="text-sm text-slate-500 dark:text-slate-400">Get notified when new files are shared with you.</p>
              </div>
              <Switch 
                checked={prefs?.newFileUploaded} 
                onCheckedChange={(c) => handleToggle('newFileUploaded', c)}
                disabled={updatePrefsMutation.isPending}
                style={{ backgroundColor: prefs?.newFileUploaded ? primaryColor : undefined }} 
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-medium text-slate-900 dark:text-slate-50">Weekly Digest</Label>
                <p className="text-sm text-slate-500 dark:text-slate-400">Receive a weekly summary of activities.</p>
              </div>
              <Switch 
                checked={prefs?.weeklyDigest} 
                onCheckedChange={(c) => handleToggle('weeklyDigest', c)}
                disabled={updatePrefsMutation.isPending}
                style={{ backgroundColor: prefs?.weeklyDigest ? primaryColor : undefined }} 
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
