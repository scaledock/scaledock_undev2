"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { trpc } from "@/lib/trpc/client";

export type AccessLevel = "ALL" | "OWN_CLIENTS" | "ASSIGNED_ONLY" | "NONE";

export interface Permissions {
  viewClients: AccessLevel;
  manageClients: AccessLevel;
  viewProjects: AccessLevel;
  manageProjects: AccessLevel;
  viewTasks: AccessLevel;
  manageTasks: AccessLevel;
  viewApprovals: AccessLevel;
  manageApprovals: AccessLevel;
  submitApprovals: boolean;
  approveReject: boolean;
  viewReports: AccessLevel;
  generateReports: AccessLevel;
  viewAIInsights: boolean;
  viewLeads: boolean;
  manageLeads: boolean;
  viewProfitability: boolean;
  manageTeamMembers: boolean;
  manageServices: boolean;
  manageSettings: boolean;
  accessBilling: boolean;
  deleteAgencyAccount: boolean;
  createCustomRoles: boolean;
}

interface PermissionsContextType {
  roleName: string | null;
  permissions: Permissions | null;
  user: any | null;
  isLoading: boolean;
}

const PermissionsContext = createContext<PermissionsContextType>({
  roleName: null,
  permissions: null,
  user: null,
  isLoading: true,
});

export const usePermissions = () => useContext(PermissionsContext);

export function PermissionsProvider({ children }: { children: ReactNode }) {
  const { data: session, isLoading } = trpc.auth.me.useQuery();

  return (
    <PermissionsContext.Provider 
      value={{ 
        roleName: session?.userRole || null, 
        permissions: null,
        user: session?.user || null,
        isLoading
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}
