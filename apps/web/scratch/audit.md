# ScaleDock — Project Progress & Technical Audit Report
**"One Dock, Infinite Solutions."**
**Date:** May 30, 2026

---

## SECTION 1 — Completed Modules

**1. Authentication & Onboarding**
- **Folders/Files:** `app/(auth)/`, `server/routers/onboarding.ts`, `components/providers/ClerkProvider`
- **Description:** Complete user authentication flow using Clerk, with a custom onboarding process to route users as either Agency Owners, Team Members, or Clients. 
- **Status:** Fully Working.

**2. Team Management & Directory**
- **Folders/Files:** `app/(dashboard)/settings/team/`, `server/routers/team.ts`, `server/db/schema.ts` (users, departments, team_salary, team_audit_log tables)
- **Description:** Allows agency owners to invite team members, assign them to departments, and manage their employment details. Includes an encrypted module for storing bank/salary details.
- **Status:** Fully Working.

**3. Client Management & Client Portal**
- **Folders/Files:** `app/(dashboard)/clients/`, `app/(portal)/`, `server/routers/clients.ts`, `server/routers/portal.ts`
- **Description:** A CRM specifically for agency clients. Stores client details, budgets, and contacts. The Client Portal is a dedicated UI (`/portal`) where clients log in to view their specific approvals, reports, and files, customized with the Agency's branding.
- **Status:** Fully Working.

**4. Projects & Tasks (Kanban Board)**
- **Folders/Files:** `app/(dashboard)/projects/`, `server/routers/tasks.ts`, `server/routers/projects.ts`, `components/KanbanBoard.tsx`
- **Description:** Project creation and task management using a drag-and-drop Kanban interface. Supports task assignments, sub-checklists, due dates, task comments, and recurring tasks.
- **Status:** Fully Working.

**5. Approvals Workflow**
- **Folders/Files:** `app/(dashboard)/approvals/`, `app/(portal)/approvals/`, `server/routers/approvals.ts`
- **Description:** A core feature for agencies to submit deliverables (images, docs) to clients for review. Supports versioning, status workflows (Draft -> Internal Review -> Sent to Client -> Approved/Changes Requested), and internal/external commenting.
- **Status:** Fully Working.

**6. Profitability & Analytics**
- **Folders/Files:** `app/(dashboard)/profitability/`, `server/routers/profitability.ts`, `server/db/schema.ts` (agency_overhead, tool_costs, client_revenue_entries tables)
- **Description:** Tracks agency overheads, tool subscriptions, and team salary allocations to compute the net profit margin per client. 
- **Status:** Fully Working.

**7. Automated Notifications & Emailing**
- **Folders/Files:** `lib/email.ts`, `app/api/jobs/send-email/`, `server/routers/approvals.ts`
- **Description:** A queue-based emailing system using QStash and Resend. Dispatches emails for task assignments and approval updates. Also includes a real-time in-app notification popover (`NotificationsPopover.tsx`).
- **Status:** Fully Working.

---

## SECTION 2 — Technology Stack

Based on `package.json`, environment variables, and codebase imports:

- **Frontend Framework:** Next.js 14.2.15 (App Router)
- **UI Libraries:** React 18, Tailwind CSS, Radix UI (`@radix-ui/*`), shadcn/ui components, Framer Motion (animations), `lucide-react` (icons).
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`
- **Backend/API Layer:** tRPC (`@trpc/server`, `@trpc/client`, `@trpc/react-query`)
- **Database & ORM:** PostgreSQL (hosted on Supabase) accessed via Drizzle ORM (`drizzle-orm`, `drizzle-kit`).
- **Authentication:** Clerk (`@clerk/nextjs`)
- **File Storage:** Supabase Storage (`@supabase/supabase-js`)
- **Email Service:** Resend (`resend`), styled with React Email (`@react-email/components`)
- **Background Jobs/Scheduling:** Upstash QStash (`@upstash/qstash`)
- **Payment Gateway:** Razorpay (`razorpay` - installed but minimal implementation)
- **Real-time/WebSockets:** Supabase Realtime (`supabase.channel('public:notifications')`)
- **State Management & Fetching:** React Query (`@tanstack/react-query`), Zustand (`zustand`)
- **Form Handling & Validation:** React Hook Form (`react-hook-form`), Zod (`zod`)
- **Security:** Node `crypto` library for AES-256-CBC encryption of bank/PAN details.
- **Data Visualization:** Recharts (`recharts`)
- **Dev Tooling:** TypeScript 5, ESLint, PostCSS, TailwindCSS compiler.

---

## SECTION 3 — Incomplete or Placeholder Features

**1. AI Insights**
- **What exists:** UI Button in sidebar, route folder `app/(dashboard)/ai-insights/`.
- **What is missing:** Actual LLM API integration (e.g., Gemini/OpenAI). Currently acts as a static placeholder.
- **Estimated effort:** Medium.

**2. Billing & Invoicing**
- **What exists:** Razorpay package installed, Razorpay keys in `.env`, a 404ing API route (`/api/billing/create-order`).
- **What is missing:** Frontend checkout flow, invoice generation UI, webhook handlers to update DB on successful payments.
- **Estimated effort:** Large.

**3. WhatsApp Notifications**
- **What exists:** DB schema fields (`send_whatsapp: boolean` in `approvals` table).
- **What is missing:** API Integration with Meta Graph API or Twilio to dispatch the messages.
- **Estimated effort:** Medium.

**4. Scheduled PDF Reports**
- **What exists:** `reportSchedules` DB table, QStash cron job triggers.
- **What is missing:** Logic to reliably dynamically render HTML/React into a PDF blob and attach it to the recurring email payload.
- **Estimated effort:** Medium.

---

## SECTION 4 — Technical Debt & Issues

- **Database Connection Handling:** The application relies on standard Drizzle connection. During heavy async/queue operations (like QStash hitting localhost), there are occasional `FATAL: password authentication failed` connection drops. A robust connection pooler like Supavisor is recommended.
- **Missing Optimistic Updates:** Dragging tasks in the Kanban board waits for the server response before re-rendering in the new list, leading to a slight UI lag. Needs `onMutate` optimistic updates via React Query.
- **Hardcoded Values:** There are mocked QStash schedule IDs in `server/routers/tasks.ts` fallback blocks when running locally.
- **TODOs found in code:**
  - `app/api/cron/recurring-approvals/route.ts`: `// TODO: Queue email to original.submitted_by to notify them that a draft is ready`
- **Soft Deletes Missing:** Entities like `tasks` and `approvals` are deleted via `onDelete: 'cascade'`. Implementing soft-deletes (`is_deleted` boolean) would be safer for an enterprise application to prevent accidental data loss.

---

## SECTION 5 — Database Schema Overview

- **agencies:** Core multi-tenant tenant table.
- **roles / users:** Stores RBAC permissions, Auth IDs, and encrypted team personal/salary data.
- **departments:** Groups users.
- **clients / client_contacts:** Stores CRM data for agency clients.
- **client_invitations / team_invitations:** Tracks pending user invites.
- **services / agency_services / client_services:** Tracks service catalog.
- **projects:** Groups tasks. Relates to clients and agencies.
- **tasks / task_assignees / task_comments:** Kanban board entities.
- **notifications / activity_logs:** Global system logs and user alerts.
- **approvals / approval_versions / approval_files / approval_comments / approval_checklist_items:** The entire deliverable review module.
- **recurring_approvals / approval_templates:** Automation for approvals.
- **leads:** Lightweight CRM pipeline for prospective clients.
- **client_folders / client_files / client_discussions:** Client portal document storage.
- **profitability_records / agency_overhead / tool_costs / team_salary_allocations / client_revenue_entries / client_misc_costs / profitability_alerts:** The financial tracking module.
- **reportSchedules / portalNotificationPreferences:** Client automation and notification preferences.

---

## SECTION 6 — Folder & File Structure

```text
apps/web/
├── app/
│   ├── (auth)/             # Clerk Login/Signup routes
│   ├── (dashboard)/        # Agency UI (Team, Clients, Kanban, Financials)
│   ├── (marketing)/        # Landing Pages
│   ├── (portal)/           # Client-facing UI
│   ├── api/                # Webhooks, TRPC endpoint, Cron jobs
│   └── layout.tsx          # Root Layout
├── components/
│   ├── providers/          # TRPC, Clerk, Theme providers
│   ├── ui/                 # shadcn UI components
│   └── ...                 # KanbanBoard, GlobalSearch, NotificationsPopover
├── lib/
│   ├── trpc/               # TRPC client configuration
│   ├── supabase/           # File storage utilities
│   ├── email.ts            # Resend/QStash mailer logic
│   └── encryption.ts       # AES-256 utilities
├── server/
│   ├── db/                 # schema.ts and drizzle configuration
│   ├── routers/            # Feature-specific TRPC routers (tasks, approvals, etc.)
│   └── trpc.ts             # TRPC context and middleware
├── scratch/                # Generated reports and scratchpads
└── package.json            # Dependency manifest
```

---

## SECTION 7 — What Is NOT Yet Started

These features have zero implementation in the codebase (no UI, no API, no Schema):

1. **Internal Chat/Messaging System:** There is no schema or UI for a Slack-like real-time chat module for the agency.
2. **Proposals & Contracts:** No document builder, e-signature integration, or contract schema.
3. **Social Media Scheduler:** Often found in Agency OS tools, but completely absent here.
4. **Time Tracking/Stopwatch:** While salary allocations exist, there is no real-time clock-in/clock-out or task stopwatch feature.

---

### Audit Summary
- **Total Completed Core Modules:** 7
- **Incomplete/Placeholder Modules:** 4
- **Modules Not Started:** 4

*Audit Completed by ScaleDock Technical Auditor.*
