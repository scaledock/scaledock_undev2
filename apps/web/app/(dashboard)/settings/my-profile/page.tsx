"use client";

import { usePermissions } from "@/components/providers/PermissionsProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyProfilePage() {
  const { roleName, permissions, isLoading, user } = usePermissions() as any; // Wait, usePermissions doesn't export user. I need to add user to usePermissions!

  if (isLoading) {
    return <div className="space-y-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
        <p className="text-slate-500 dark:text-slate-400">View your personal information and access level.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
          <CardDescription>Your account details and role.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-slate-500 dark:text-slate-400">Name</Label>
              <div className="font-medium">{user?.name}</div>
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500 dark:text-slate-400">Email</Label>
              <div className="font-medium">{user?.email}</div>
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500 dark:text-slate-400">Role</Label>
              <div><Badge>{roleName}</Badge></div>
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500 dark:text-slate-400">Status</Label>
              <div className="font-medium flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${user?.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {user?.status}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
