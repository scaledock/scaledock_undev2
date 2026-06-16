const ReactPDF = require('@react-pdf/renderer');
const React = require('react');

const { Document, Page, Text, View, StyleSheet } = ReactPDF;

const styles = StyleSheet.create({
  page: { flexDirection: 'column', backgroundColor: '#FFFFFF', padding: 30 },
  header: { marginBottom: 20, borderBottom: '2pt solid #0A1128', paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0A1128', marginBottom: 5 },
  tagline: { fontSize: 14, fontStyle: 'italic', color: '#555', marginBottom: 10 },
  date: { fontSize: 12, color: '#333' },
  section: { marginVertical: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', backgroundColor: '#f0f4f8', padding: 5, marginBottom: 10 },
  subTitle: { fontSize: 14, fontWeight: 'bold', marginTop: 10, marginBottom: 5, color: '#0A1128' },
  text: { fontSize: 11, marginBottom: 4, lineHeight: 1.5, color: '#333' },
  bullet: { fontSize: 11, marginBottom: 4, marginLeft: 15, lineHeight: 1.5 },
  bold: { fontWeight: 'bold' }
});

const MyDocument = () => (
  React.createElement(Document, null, 
    // PAGE 1: Intro & Completed Modules
    React.createElement(Page, { size: "A4", style: styles.page },
      React.createElement(View, { style: styles.header },
        React.createElement(Text, { style: styles.title }, "ScaleDock - Technical Audit Report"),
        React.createElement(Text, { style: styles.tagline }, "\"One Dock, Infinite Solutions.\""),
        React.createElement(Text, { style: styles.date }, "Date: May 30, 2026")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 1 — Completed Modules"),
        
        React.createElement(Text, { style: styles.subTitle }, "1. Authentication & Onboarding"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(auth)/, server/routers/onboarding.ts, components/providers/ClerkProvider"),
        React.createElement(Text, { style: styles.text }, "• Description: Complete user authentication flow using Clerk, with a custom onboarding process to route users as either Agency Owners, Team Members, or Clients."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working."),
        
        React.createElement(Text, { style: styles.subTitle }, "2. Team Management & Directory"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(dashboard)/settings/team/, server/routers/team.ts, server/db/schema.ts"),
        React.createElement(Text, { style: styles.text }, "• Description: Allows agency owners to invite team members, assign them to departments, and manage their employment details. Includes an encrypted module for storing bank/salary details."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working."),
        
        React.createElement(Text, { style: styles.subTitle }, "3. Client Management & Client Portal"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(dashboard)/clients/, app/(portal)/, server/routers/clients.ts"),
        React.createElement(Text, { style: styles.text }, "• Description: A CRM specifically for agency clients. Stores client details, budgets, and contacts. The Client Portal is a dedicated UI where clients log in to view their specific approvals, reports, and files."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working."),

        React.createElement(Text, { style: styles.subTitle }, "4. Projects & Tasks (Kanban Board)"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(dashboard)/projects/, server/routers/tasks.ts, components/KanbanBoard.tsx"),
        React.createElement(Text, { style: styles.text }, "• Description: Project creation and task management using a drag-and-drop Kanban interface. Supports task assignments, sub-checklists, due dates, task comments, and recurring tasks."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working.")
      )
    ),
    
    // PAGE 2: More Completed Modules & Tech Stack
    React.createElement(Page, { size: "A4", style: styles.page },
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.subTitle }, "5. Approvals Workflow"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(dashboard)/approvals/, app/(portal)/approvals/, server/routers/approvals.ts"),
        React.createElement(Text, { style: styles.text }, "• Description: A core feature for agencies to submit deliverables to clients for review. Supports versioning, status workflows, and internal/external commenting."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working."),

        React.createElement(Text, { style: styles.subTitle }, "6. Profitability & Analytics"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: app/(dashboard)/profitability/, server/routers/profitability.ts"),
        React.createElement(Text, { style: styles.text }, "• Description: Tracks agency overheads, tool subscriptions, and team salary allocations to compute the net profit margin per client."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working."),
        
        React.createElement(Text, { style: styles.subTitle }, "7. Automated Notifications & Emailing"),
        React.createElement(Text, { style: styles.text }, "• Folders/Files: lib/email.ts, app/api/jobs/send-email/, server/routers/approvals.ts"),
        React.createElement(Text, { style: styles.text }, "• Description: A queue-based emailing system using QStash and Resend. Dispatches emails for task assignments and approval updates. Includes a real-time in-app notification popover."),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "• Status: Fully Working.")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 2 — Technology Stack"),
        React.createElement(Text, { style: styles.bullet }, "• Frontend Framework: Next.js 14.2.15 (App Router)"),
        React.createElement(Text, { style: styles.bullet }, "• UI Libraries: React 18, Tailwind CSS, Radix UI, shadcn/ui components, Framer Motion, lucide-react"),
        React.createElement(Text, { style: styles.bullet }, "• Drag & Drop: @dnd-kit/core, @dnd-kit/sortable"),
        React.createElement(Text, { style: styles.bullet }, "• Backend/API Layer: tRPC (@trpc/server, @trpc/client)"),
        React.createElement(Text, { style: styles.bullet }, "• Database & ORM: PostgreSQL (Supabase) via Drizzle ORM (drizzle-orm)"),
        React.createElement(Text, { style: styles.bullet }, "• Authentication: Clerk (@clerk/nextjs)"),
        React.createElement(Text, { style: styles.bullet }, "• File Storage: Supabase Storage (@supabase/supabase-js)"),
        React.createElement(Text, { style: styles.bullet }, "• Email Service: Resend (resend), React Email"),
        React.createElement(Text, { style: styles.bullet }, "• Background Jobs/Scheduling: Upstash QStash (@upstash/qstash)"),
        React.createElement(Text, { style: styles.bullet }, "• Payment Gateway: Razorpay (installed but minimal implementation)"),
        React.createElement(Text, { style: styles.bullet }, "• Real-time/WebSockets: Supabase Realtime"),
        React.createElement(Text, { style: styles.bullet }, "• State Management: React Query, Zustand"),
        React.createElement(Text, { style: styles.bullet }, "• Security: Node crypto for AES-256-CBC encryption"),
        React.createElement(Text, { style: styles.bullet }, "• Data Visualization: Recharts")
      )
    ),

    // PAGE 3: Incomplete, Debt, Schema, Structure, Not Started
    React.createElement(Page, { size: "A4", style: styles.page },
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 3 — Incomplete or Placeholder Features"),
        React.createElement(Text, { style: styles.bullet }, "1. AI Insights: UI button exists. Missing LLM API integration. Effort: Medium"),
        React.createElement(Text, { style: styles.bullet }, "2. Billing & Invoicing: Razorpay installed, API 404s. Missing frontend checkout/invoicing. Effort: Large"),
        React.createElement(Text, { style: styles.bullet }, "3. WhatsApp Notifications: DB schema exists. Missing Meta API/Twilio. Effort: Medium"),
        React.createElement(Text, { style: styles.bullet }, "4. Scheduled PDF Reports: DB schema exists. Missing reliable rendering logic. Effort: Medium")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 4 — Technical Debt & Issues"),
        React.createElement(Text, { style: styles.bullet }, "• Database Connections: No connection pooler used. Supavisor recommended to fix FATAL errors."),
        React.createElement(Text, { style: styles.bullet }, "• Optimistic Updates: Missing in Kanban board drag-and-drop leading to UI lag."),
        React.createElement(Text, { style: styles.bullet }, "• Hardcoded Values: Mocked QStash schedule IDs in tasks.ts fallback blocks."),
        React.createElement(Text, { style: styles.bullet }, "• TODOs: 'Queue email to original.submitted_by to notify them that a draft is ready' in recurring-approvals."),
        React.createElement(Text, { style: styles.bullet }, "• Soft Deletes Missing: Entities cascade deleted directly instead of an is_deleted flag.")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 5 — Database Schema Overview"),
        React.createElement(Text, { style: styles.bullet }, "• Core: agencies, roles, users, departments"),
        React.createElement(Text, { style: styles.bullet }, "• Clients: clients, client_contacts, client_invitations"),
        React.createElement(Text, { style: styles.bullet }, "• Projects/Tasks: projects, tasks, task_assignees, task_comments"),
        React.createElement(Text, { style: styles.bullet }, "• Approvals: approvals, approval_versions, approval_files, approval_comments"),
        React.createElement(Text, { style: styles.bullet }, "• CRM & Finance: leads, profitability_records, agency_overhead, team_salary_allocations")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 6 — Folder & File Structure"),
        React.createElement(Text, { style: styles.text }, "apps/web/"),
        React.createElement(Text, { style: styles.text }, " ├── app/ (auth, dashboard, marketing, portal, api, layout)"),
        React.createElement(Text, { style: styles.text }, " ├── components/ (providers, ui library, custom blocks)"),
        React.createElement(Text, { style: styles.text }, " ├── lib/ (trpc client, supabase config, email sender)"),
        React.createElement(Text, { style: styles.text }, " └── server/ (db schema, TRPC routers, context)")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "SECTION 7 — What Is NOT Yet Started"),
        React.createElement(Text, { style: styles.bullet }, "1. Internal Chat/Messaging System (No schema/UI)"),
        React.createElement(Text, { style: styles.bullet }, "2. Proposals & Contracts (No schema/UI)"),
        React.createElement(Text, { style: styles.bullet }, "3. Social Media Scheduler (No schema/UI)"),
        React.createElement(Text, { style: styles.bullet }, "4. Time Tracking/Stopwatch (No schema/UI)")
      ),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, "Audit Summary"),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "Total Completed Core Modules: 7"),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "Incomplete/Placeholder Modules: 4"),
        React.createElement(Text, { style: styles.text, ...{style: [styles.text, styles.bold]} }, "Modules Not Started: 4")
      )
    )
  )
);

ReactPDF.render(React.createElement(MyDocument), `${__dirname}/ScaleDock_Technical_Audit.pdf`);
console.log('PDF generated successfully!');
