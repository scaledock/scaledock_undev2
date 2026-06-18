import { router } from '../trpc';
import { onboardingRouter } from './onboarding';
import { clientsRouter } from './clients';
import { projectsRouter } from './projects';
import { tasksRouter } from './tasks';
import { analyticsRouter } from './analytics';
import { agencyRouter } from './agency';
import { invitationsRouter } from './invitations';
import { portalRouter } from './portal';

import { servicesRouter } from './services';
import { rolesRouter } from './roles';
import { teamRouter } from './team';
import { departmentsRouter } from './departments';
import { approvalsRouter } from './approvals';
import { leadsRouter } from './leads';
import { profitabilityV2Router } from './profitability_v2';
import { reportsRouter } from './reports';
import { aiInsightsRouter } from './aiInsights';
import { aiProviderRouter } from './aiProvider';
import { auditRouter } from './audit';
import { churnRouter } from './churn';
import { invoicesRouter } from './invoices';

import { authRouter } from './auth';

export const appRouter = router({
  auth: authRouter,
  invoices: invoicesRouter,
  onboarding: onboardingRouter,
  clients: clientsRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
  analytics: analyticsRouter,
  agency: agencyRouter,
  invitations: invitationsRouter,
  portal: portalRouter,

  services: servicesRouter,
  roles: rolesRouter,
  team: teamRouter,
  departments: departmentsRouter,
  approvals: approvalsRouter,
  leads: leadsRouter,
  profitabilityV2: profitabilityV2Router,
  reports: reportsRouter,
  aiInsights: aiInsightsRouter,
  aiProvider: aiProviderRouter,
  audit: auditRouter,
  churn: churnRouter,
});

export type AppRouter = typeof appRouter;
