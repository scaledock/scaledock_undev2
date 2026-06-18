export type UserRole = 'owner' | 'admin' | 'project_manager' | 'team_member' | 'client';

export const PERMISSIONS = {
  agency: {
    viewSettings: (role: UserRole) => ['owner', 'admin'].includes(role),
    editSettings: (role: UserRole) => ['owner', 'admin'].includes(role),
    viewBilling: (role: UserRole) => ['owner'].includes(role),
    manageBilling: (role: UserRole) => ['owner'].includes(role),
    deleteAgency: (role: UserRole) => ['owner'].includes(role),
  },
  team: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
    manage: (role: UserRole) => ['owner', 'admin'].includes(role),
    viewSalaries: (role: UserRole) => ['owner'].includes(role),
  },
  clients: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
    manage: (role: UserRole) => ['owner', 'admin'].includes(role),
  },
  projects: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager', 'team_member'].includes(role),
    manage: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role), // Can only manage their own if PM
  },
  tasks: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager', 'team_member', 'client'].includes(role),
    create: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
    updateStatus: (role: UserRole) => true, // Anyone can update status (if assigned to them)
    delete: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
  },
  leads: {
    view: (role: UserRole) => ['owner', 'admin'].includes(role),
    manage: (role: UserRole) => ['owner', 'admin'].includes(role),
  },
  approvals: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager', 'client'].includes(role),
    manage: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
  },
  files: {
    view: (role: UserRole) => ['owner', 'admin', 'project_manager', 'team_member', 'client'].includes(role),
    upload: (role: UserRole) => ['owner', 'admin', 'project_manager', 'client'].includes(role),
    delete: (role: UserRole) => ['owner', 'admin', 'project_manager'].includes(role),
  },
  aiInsights: {
    view: (role: UserRole) => ['owner', 'admin'].includes(role),
  },
  profitability: {
    view: (role: UserRole) => ['owner', 'admin'].includes(role),
  },
};

export function requireRole(userRole: string, allowedRoles: string[]) {
  if (!allowedRoles.includes(userRole)) {
    throw new Error(`Forbidden: Requires one of [${allowedRoles.join(", ")}]`);
  }
}
