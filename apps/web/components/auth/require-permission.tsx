"use client";

import { ReactNode } from "react";
import { useUserRole } from "@/hooks/use-user-role";
import { UserRole } from "@/lib/permissions";
import { AccessDenied } from "./access-denied";

interface RequirePermissionProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  condition?: (role: UserRole) => boolean;
  fallback?: ReactNode;
}

export function RequirePermission({ 
  children, 
  allowedRoles, 
  condition,
  fallback
}: RequirePermissionProps) {
  const { role, isLoaded } = useUserRole();

  if (!isLoaded) {
    return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  if (!role) {
    return fallback ? <>{fallback}</> : <AccessDenied />;
  }

  const hasAccessByRole = allowedRoles ? allowedRoles.includes(role) : true;
  const hasAccessByCondition = condition ? condition(role) : true;

  if (!hasAccessByRole || !hasAccessByCondition) {
    return fallback ? <>{fallback}</> : <AccessDenied />;
  }

  return <>{children}</>;
}
