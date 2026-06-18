import { pgTable, uuid, text, timestamp, integer, boolean, json, jsonb, date, pgEnum, foreignKey, numeric } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["owner", "admin", "project_manager", "team_member", "client"]);

export const agencies = pgTable("agencies", {
                    last_dunning_at: timestamp("last_dunning_at"),
dunning_attempts: integer("dunning_attempts").default(0),
current_period_end: timestamp("current_period_end"),
billing_idempotency_key: text("billing_idempotency_key"),
razorpay_subscription_id: text("razorpay_subscription_id"),
place_of_business: text("place_of_business"),
billing_address: jsonb("billing_address"),
pan: text("pan"),
gstin: text("gstin"),
id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  logo_url: text("logo_url"),
  primary_color: text("primary_color"),
  secondary_color: text("secondary_color"),
  website: text("website"),
  support_email: text("support_email"),
  timezone: text("timezone"),
  gst_number: text("gst_number"),
  plan: text("plan").default("trial"),
  billing_email: text("billing_email"),
  trial_ends_at: timestamp("trial_ends_at"),
  subscription_ends_at: timestamp("subscription_ends_at"),
  subscription_id: text("subscription_id"),
  subscription_status: text("subscription_status"),
  razorpay_customer_id: text("razorpay_customer_id"),
  legal_entity: text("legal_entity"),
  address: text("address"),
  ai_data_consent: boolean("ai_data_consent").default(false),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
  dunning_status: text("dunning_status").default("none"),
  dunning_updated_at: timestamp("dunning_updated_at"),
  gst_state_code: text("gst_state_code").notNull().default("27"),
  billing_status: text("billing_status"),
  cancelled_at: timestamp("cancelled_at"),
});

export const coupons = pgTable("coupons", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  plan: text("plan").notNull(),
  duration_months: integer("duration_months").notNull(),
  max_uses: integer("max_uses").notNull(),
  used_count: integer("used_count").default(0).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const coupon_passwords = pgTable("coupon_passwords", {
  id: uuid("id").primaryKey().defaultRandom(),
  coupon_id: uuid("coupon_id").references(() => coupons.id, { onDelete: 'cascade' }).notNull(),
  password: text("password").notNull(),
  is_used: boolean("is_used").default(false).notNull(),
  used_by_agency_id: uuid("used_by_agency_id").references(() => agencies.id),
  used_at: timestamp("used_at"),
  created_at: timestamp("created_at").defaultNow(),
});

export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }), // null for preset roles
  name: text("name").notNull(),
  description: text("description"),
  is_preset: boolean("is_preset").default(false).notNull(),
  base_role_id: uuid("base_role_id"), // Self-reference to cloned role id
  permissions: json("permissions").notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id"), // Optional: only set if role is 'client'
  clerk_id: text("clerk_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: roleEnum("role").default("team_member").notNull(),
  must_enable_2fa_by: timestamp("must_enable_2fa_by"),
  // New Team Member fields
  personal_email: text("personal_email"),
  personal_phone: text("personal_phone"),
  date_of_birth: timestamp("date_of_birth"),
  gender: text("gender"),
  personal_address: text("personal_address"),
  profile_photo_url: text("profile_photo_url"),
  emergency_contact_name: text("emergency_contact_name"),
  emergency_contact_phone: text("emergency_contact_phone"),
  department_id: uuid("department_id"), // references departments.id (added later in file)
  employment_type: text("employment_type"), // Full Time / Part Time / Freelancer / Intern
  job_title: text("job_title"),
  reporting_manager_id: uuid("reporting_manager_id"), // self-reference to users.id
  date_of_joining: timestamp("date_of_joining"),
  status: text("status").default("Active").notNull(), // Active / Inactive / On Leave
  internal_notes: text("internal_notes"),
  salary_inr: integer("salary_inr"), // added for profitability
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const client_invitations = pgTable("client_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id").notNull(),
  email: text("email").notNull(),
  status: text("status").default("Pending").notNull(), // Pending, Accepted
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const team_invitations = pgTable("team_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  email: text("email").notNull(),
  name: text("name"),
  role: roleEnum("role").default("team_member").notNull(),
  department_id: uuid("department_id"),
  employment_type: text("employment_type"),
  job_title: text("job_title"),
  personal_email: text("personal_email"),
  personal_phone: text("personal_phone"),
  gender: text("gender"),
  personal_address: text("personal_address"),
  emergency_contact_name: text("emergency_contact_name"),
  emergency_contact_phone: text("emergency_contact_phone"),
  internal_notes: text("internal_notes"),
  status: text("status").default("Pending").notNull(), // Pending, Accepted
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const clients = pgTable("clients", {
            risk_calculated_at: timestamp("risk_calculated_at"),
last_engagement_at: timestamp("last_engagement_at"),
churn_risk_factors: jsonb("churn_risk_factors").default("[]"),
churn_risk_level: text("churn_risk_level"),
churn_risk_score: numeric("churn_risk_score", { precision: 3, scale: 2 }).default("0"),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // e.g. Ecommerce, SaaS, Local
  status: text("status").default("Active").notNull(), // Active/Paused/At Risk
  monthly_budget: integer("monthly_budget").default(0), // Repurposed as Total Revenue / Retainer
  provides_ads_service: boolean("provides_ads_service").default(false),
  ad_spend_budget: integer("ad_spend_budget").default(0),
  currency: text("currency").default("INR"),
  contact_name: text("contact_name"),
  contact_email: text("contact_email"),
  contact_phone: text("contact_phone"),
  website: text("website"),
  service_tier: text("service_tier"),
  billing_cycle: text("billing_cycle").default("Monthly"),
  notes: text("notes"),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  churnRiskScore: numeric("churnRiskScore", { precision: 3, scale: 2 }).default('0'),
  churnRiskLevel: text("churnRiskLevel"), // low, medium, high, critical
  churnRiskFactors: json("churnRiskFactors").$type<string[]>().default([]),
  lastEngagementAt: timestamp("last_engagement_at"),
  riskCalculatedAt: timestamp("risk_calculated_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const client_contacts = pgTable("client_contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  role: text("role").default("Contact"), // e.g., "Marketing Director", "Billing"
  is_primary: boolean("is_primary").default(false),
  created_at: timestamp("created_at").defaultNow(),
});

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }), // Nullable for master list
  name: text("name").notNull(),
  category: text("category").notNull(),
  is_custom: boolean("is_custom").default(false).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const agency_services = pgTable("agency_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  service_id: uuid("service_id").references(() => services.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const client_services = pgTable("client_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  service_id: uuid("service_id").references(() => services.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const client_team_members = pgTable("client_team_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});


export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id").references(() => clients.id).notNull(),
  name: text("name").notNull(),
  status: text("status").default("Active").notNull(),
  start_date: timestamp("start_date"),
  due_date: timestamp("due_date"),
  owner_id: uuid("owner_id").references(() => users.id),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

import { AnyPgColumn } from "drizzle-orm/pg-core";

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  project_id: uuid("project_id").references(() => projects.id).notNull(),
  assignee_id: uuid("assignee_id").references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").default("To Do").notNull(),
  priority: text("priority").default("Medium").notNull(),
  sort_order: integer("sort_order").default(0).notNull(),
  checklist: json("checklist").$type<{ id: string, title: string, completed: boolean }[]>().default([]),
  due_date: timestamp("due_date"),
  recurrence: text("recurrence").default("none").notNull(),
  qstash_schedule_id: text("qstash_schedule_id"),
  recurrence_rule: text("recurrence_rule"),
  recurrence_end_date: timestamp("recurrence_end_date"),
  parent_task_id: uuid("parent_task_id"),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const task_assignees = pgTable("task_assignees", {
  id: uuid("id").primaryKey().defaultRandom(),
  task_id: uuid("task_id").references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});


export const churn_signals = pgTable("churn_signals", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  signal_type: text("signal_type").notNull(), // e.g. low_engagement, profitability_negative
  severity: text("severity").notNull(), // low, medium, high
  detail: json("detail"),
  detected_at: timestamp("detected_at").defaultNow(),
  resolved: boolean("resolved").default(false),
  resolved_at: timestamp("resolved_at"),
});

export const churn_score_history = pgTable("churn_score_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  score: numeric("score", { precision: 3, scale: 2 }).notNull(),
  level: text("level").notNull(), // low, medium, high, critical
  snapshot_at: timestamp("snapshot_at").defaultNow(),
});

export const task_comments = pgTable("task_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  task_id: uuid("task_id").references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  content: text("content").notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }), // nullable for legacy
  type: text("type").default("general").notNull(),
  title: text("title").default("Notification").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  metadata: json("metadata").$type<Record<string, any>>().default({}),
  is_read: boolean("is_read").default(false).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const user_notification_preferences = pgTable("user_notification_preferences", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  event_type: text("event_type").notNull(),
  email_enabled: boolean("email_enabled").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const activity_logs = pgTable("activity_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  action_type: text("action_type").notNull(), // e.g., 'created_task', 'uploaded_file', 'commented'
  entity_id: uuid("entity_id").notNull(), // ID of the related entity
  entity_type: text("entity_type").notNull(), // e.g., 'task', 'project', 'file'
  description: text("description").notNull(), // e.g., 'Amit completed task Draft Monthly Report'
  link: text("link"),
  created_at: timestamp("created_at").defaultNow(),
});

export const approvals = pgTable("approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  project_id: uuid("project_id").references(() => projects.id, { onDelete: 'set null' }),
  title: text("title").notNull(),
  type: text("type").notNull(),
  service_id: uuid("service_id").references(() => services.id, { onDelete: 'set null' }),
  priority: text("priority").default("Normal").notNull(),
  status: text("status").default("Draft").notNull(),
  submitted_by: uuid("submitted_by").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  internal_reviewer_id: uuid("internal_reviewer_id").references(() => users.id, { onDelete: 'set null' }),
  description: text("description"),
  internal_notes: text("internal_notes"),
  current_version: integer("current_version").default(1).notNull(),
  allow_download: boolean("allow_download").default(false).notNull(),
  require_checklist: boolean("require_checklist").default(false).notNull(),
  send_whatsapp: boolean("send_whatsapp").default(false).notNull(),
  expiry_date: timestamp("expiry_date"),
  due_date: timestamp("due_date"),
  is_recurring: boolean("is_recurring").default(false).notNull(),
  recurrence_type: text("recurrence_type"),
  recurrence_interval: integer("recurrence_interval"),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const approval_versions = pgTable("approval_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  version_number: integer("version_number").notNull(),
  uploaded_by: uuid("uploaded_by").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  files_json: json("files_json"), // array of { url, label, type, size, thumbnail_url }
  upload_notes: text("upload_notes"),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
});

export const approval_files = pgTable("approval_files", {
    deleted_at: timestamp("deleted_at"),
id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  version_id: uuid("version_id").references(() => approval_versions.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  file_name: text("file_name").notNull(),
  file_type: text("file_type").notNull(),
  file_size: integer("file_size"),
  file_url: text("file_url").notNull(),
  thumbnail_url: text("thumbnail_url"),
  label: text("label"),
  sort_order: integer("sort_order").default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const approval_comments = pgTable("approval_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  author_id: uuid("author_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  author_type: text("author_type").default("team").notNull(),
  comment_text: text("comment_text").notNull(),
  is_internal: boolean("is_internal").default(false).notNull(),
  parent_comment_id: uuid("parent_comment_id"), // self reference handled loosely to avoid cycle issues
  attachment_url: text("attachment_url"),
  pin_data_json: json("pin_data_json"), // { x: number, y: number, file_id: string }
  timestamp_seconds: integer("timestamp_seconds"),
  is_edited: boolean("is_edited").default(false).notNull(),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const approval_checklist_items = pgTable("approval_checklist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  item_text: text("item_text").notNull(),
  is_checked: boolean("is_checked").default(false).notNull(),
  checked_by: uuid("checked_by").references(() => users.id, { onDelete: 'set null' }),
  checked_at: timestamp("checked_at"),
  sort_order: integer("sort_order").default(0),
  created_at: timestamp("created_at").defaultNow(),
});

export const approval_activity_log = pgTable("approval_activity_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  actor_id: uuid("actor_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  actor_type: text("actor_type").default("team").notNull(),
  action: text("action").notNull(),
  metadata_json: json("metadata_json"),
  created_at: timestamp("created_at").defaultNow(),
});

export const approval_notifications = pgTable("approval_notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  recipient_id: uuid("recipient_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  recipient_type: text("recipient_type").default("team").notNull(),
  notification_type: text("notification_type").notNull(),
  sent_at: timestamp("sent_at"),
  email_status: text("email_status").default("pending").notNull(), // pending, sent, delivered, failed
  created_at: timestamp("created_at").defaultNow(),
});

export const approval_templates = pgTable("approval_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  name: text("name").notNull(),
  approval_type: text("approval_type").notNull(),
  description_template: text("description_template"),
  checklist_items_json: json("checklist_items_json"),
  sharing_settings_json: json("sharing_settings_json"),
  created_by: uuid("created_by").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const recurring_approvals = pgTable("recurring_approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  approval_id: uuid("approval_id").references(() => approvals.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  recurrence_type: text("recurrence_type").notNull(), // Weekly, Bi-weekly, Monthly, Custom
  recurrence_interval: integer("recurrence_interval"), // e.g., 7 days
  next_due_date: timestamp("next_due_date").notNull(),
  last_created_at: timestamp("last_created_at"),
  is_active: boolean("is_active").default(true).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  name: text("name").notNull(),
  company: text("company").notNull(),
  value: integer("value").default(0),
  status: text("status").default("New").notNull(), // New, Contacted, Won, Lost
  source: text("source"),
  contact_name: text("contact_name"),
  contact_email: text("contact_email"),
  contact_phone: text("contact_phone"),
  notes: text("notes"),
  estimated_close_date: timestamp("estimated_close_date"),
  assigned_to: uuid("assigned_to").references(() => users.id, { onDelete: 'set null' }),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const client_folders = pgTable("client_folders", {
    deleted_at: timestamp("deleted_at"),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id").references(() => clients.id).notNull(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const client_files = pgTable("client_files", {
    deleted_at: timestamp("deleted_at"),
id: uuid("id").primaryKey().defaultRandom(),
  folder_id: uuid("folder_id").references(() => client_folders.id).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id").references(() => clients.id).notNull(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  size: text("size"),
  type: text("type"),
  created_at: timestamp("created_at").defaultNow(),
});

export const client_discussions = pgTable("client_discussions", {
    deleted_at: timestamp("deleted_at"),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id).notNull(),
  client_id: uuid("client_id").references(() => clients.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  status: text("status").default("Open"), // Open, Resolved
  created_at: timestamp("created_at").defaultNow(),
});

export const departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }), // null for preset departments
  name: text("name").notNull(),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  created_at: timestamp("created_at").defaultNow(),
});

export const team_salary = pgTable("team_salary", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  salary_type: text("salary_type").notNull(), // Monthly Fixed / Hourly / Project Based
  monthly_amount: integer("monthly_amount"),
  hourly_rate: integer("hourly_rate"),
  project_rate: integer("project_rate"),
  payment_mode: text("payment_mode"),
  bank_account_number_encrypted: text("bank_account_number_encrypted"),
  ifsc_code: text("ifsc_code"),
  upi_id: text("upi_id"),
  pan_number_encrypted: text("pan_number_encrypted"),
  tds_applicable: boolean("tds_applicable").default(false),
  effective_from: timestamp("effective_from").defaultNow().notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const client_time_allocation = pgTable("client_time_allocation", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  client_id: uuid("client_id").references(() => clients.id, { onDelete: 'cascade' }).notNull(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  month: timestamp("month").notNull(), // 1st of the month
  allocation_percentage: integer("allocation_percentage").notNull(), // 0 to 100
  calculated_cost: integer("calculated_cost").default(0).notNull(),
  is_overridden: boolean("is_overridden").default(false).notNull(),
  override_amount: integer("override_amount"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const team_audit_log = pgTable("team_audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  actor_id: uuid("actor_id").references(() => users.id).notNull(),
  target_user_id: uuid("target_user_id").references(() => users.id).notNull(),
  action: text("action").notNull(),
  changes_json: json("changes_json"),
  created_at: timestamp("created_at").defaultNow(),
});

// -- Profitability Module Tables --

export const agency_overhead = pgTable('agency_overhead', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),                        // e.g. "Office Rent", "Internet", "CA Fees"
  category: text('category').notNull(),                // 'rent' | 'utilities' | 'software' | 'tax' | 'owner_salary' | 'other'
  amountInr: integer('amount_inr').notNull(),          // stored in paise (â‚¹1 = 100)
  frequency: text('frequency').notNull().default('monthly'),  // 'monthly' | 'one_time'
  effectiveFrom: timestamp('effective_from').notNull(),
  effectiveTo: timestamp('effective_to'),              // null = ongoing
  notes: text('notes'),
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const tool_costs = pgTable('tool_costs', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }), // null = shared across all clients
  name: text('name').notNull(),                        // e.g. "Canva Pro", "SEMrush", "Meta Business Suite"
  amountInr: integer('amount_inr').notNull(),
  allocationMode: text('allocation_mode').notNull().default('shared'), // 'shared' | 'dedicated'
  frequency: text('frequency').notNull().default('monthly'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const team_salary_allocations = pgTable('team_salary_allocations', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  allocationPercent: integer('allocation_percent').notNull(), // 0-100, sum across all clients for one user should = 100
  month: text('month').notNull(),                      // format: 'YYYY-MM'
  is_deleted: boolean("is_deleted").default(false).notNull(),
  deleted_at: timestamp("deleted_at"),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const client_revenue_entries = pgTable('client_revenue_entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  month: text('month').notNull(),                      // 'YYYY-MM'
  type: text('type').notNull(),                        // 'retainer' | 'project' | 'upsell' | 'other'
  label: text('label').notNull(),                      // e.g. "June Retainer", "Website Redesign"
  amountInr: integer('amount_inr').notNull(),
  paymentStatus: text('payment_status').notNull().default('unpaid'), // 'paid' | 'unpaid' | 'overdue'
  dueDate: timestamp('due_date'),
  paidDate: timestamp('paid_date'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const client_misc_costs = pgTable('client_misc_costs', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  month: text('month').notNull(),
  category: text('category').notNull(),                // 'ad_spend' | 'freelancer' | 'printing' | 'stock' | 'other'
  label: text('label').notNull(),
  amountInr: integer('amount_inr').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const profitability_alerts = pgTable('profitability_alerts', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  type: text('type').notNull(),                        // 'loss_making' | 'low_margin' | 'cost_trend' | 'invoice_overdue' | 'best_client'
  message: text('message').notNull(),
  month: text('month').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const reportSchedules = pgTable('report_schedules', {
  id: uuid('id').primaryKey().defaultRandom(),
  agencyId: uuid('agency_id').notNull().references(() => agencies.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  frequency: text('frequency').notNull(),
  dayOfWeek: integer('day_of_week'),
  dayOfMonth: integer('day_of_month'),
  sendToEmails: text('send_to_emails').array().notNull(),
  isActive: boolean('is_active').notNull().default(true),
  lastSentAt: timestamp('last_sent_at'),
  nextSendAt: timestamp('next_send_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const portalNotificationPreferences = pgTable('portal_notification_preferences', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientUserId: uuid('client_user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  newApprovalRequest: boolean('new_approval_request').notNull().default(true),
  approvalStatusChanged: boolean('approval_status_changed').notNull().default(true),
  newReportAvailable: boolean('new_report_available').notNull().default(true),
  newFileUploaded: boolean('new_file_uploaded').notNull().default(true),
  taskDeadlineReminder: boolean('task_deadline_reminder').notNull().default(false),
  weeklyDigest: boolean('weekly_digest').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const invoices = pgTable("invoices", {
                                        deleted_at: timestamp("deleted_at"),
refund_amount: numeric("refund_amount", { precision: 12, scale: 2 }),
last_dunning_at: timestamp("last_dunning_at"),
dunning_attempts: integer("dunning_attempts").default(0),
emailed_at: timestamp("emailed_at"),
pdf_url: text("pdf_url"),
line_items: jsonb("line_items"),
amount_in_words: text("amount_in_words"),
cess_amount: numeric("cess_amount", { precision: 12, scale: 2 }),
igst_amount: numeric("igst_amount", { precision: 12, scale: 2 }),
sgst_amount: numeric("sgst_amount", { precision: 12, scale: 2 }),
cgst_amount: numeric("cgst_amount", { precision: 12, scale: 2 }),
subtotal_amount: numeric("subtotal_amount", { precision: 12, scale: 2 }),
recipient_address: jsonb("recipient_address"),
recipient_name: text("recipient_name"),
recipient_gstin: text("recipient_gstin"),
supplier_gstin: text("supplier_gstin"),
place_of_supply: text("place_of_supply"),
invoice_number: text("invoice_number").unique(),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  amount: integer("amount").notNull(), // Amount in paise
  currency: text("currency").default("INR").notNull(),
  status: text("status").notNull(), // 'paid', 'pending', 'failed'
  invoice_url: text("invoice_url"), // URL to the generated PDF
  razorpay_payment_id: text("razorpay_payment_id"),
  razorpay_invoice_id: text("razorpay_invoice_id"),
  created_at: timestamp("created_at").defaultNow(),
  subscription_id: text("subscription_id"),
  billing_reason: text("billing_reason"),
  hosted_invoice_url: text("hosted_invoice_url"),
});

export const invoice_sequences = pgTable("invoice_sequences", {
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  financial_year: text("financial_year").notNull(),
  last_number: integer("last_number").notNull().default(0),
});

export const ai_insights = pgTable("ai_insights", {
    deleted_at: timestamp("deleted_at"),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  type: text("type").notNull(), // 'summary' | 'anomaly' | 'recommendation'
  title: text("title").notNull(),
  body: text("body").notNull(),
  metadata: jsonb("metadata"),
  severity: text("severity"), // 'low' | 'medium' | 'high'
  generated_at: timestamp("generated_at").defaultNow(),
  is_dismissed: boolean("is_dismissed").default(false),
  week_start: date("week_start").notNull(),
});

export const ai_digests = pgTable("ai_digests", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  week_start: date("week_start").notNull(),
  summary_html: text("summary_html").notNull(),
  sent_at: timestamp("sent_at").defaultNow(),
  email_opened: boolean("email_opened").default(false),
});

export const webhook_events = pgTable("webhook_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  event_id: text("event_id").notNull().unique(),
  event_type: text("event_type").notNull(),
  processed_at: timestamp("processed_at").defaultNow(),
  status: text("status").default("processed").notNull(),
  error_message: text("error_message"),
});

export const audit_logs = pgTable("audit_logs", {
            metadata: jsonb("metadata"),
target_name: text("target_name"),
target_id: text("target_id"),
user_agent: text("user_agent"),
ip_address: text("ip_address"),
id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  user_id: text("user_id").notNull(),
  action: text("action").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const ai_usage_logs = pgTable("ai_usage_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  used_at: timestamp("used_at").defaultNow().notNull(),
  tokens_used: integer("tokens_used"),
  model: text("model"),
});

export const ai_provider_config = pgTable("ai_provider_config", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull().unique(),
  provider: text("provider").notNull().default('groq'), // 'groq' | 'openai' | 'gemini'
  encrypted_api_key: text("encrypted_api_key").notNull(),
  is_active: boolean("is_active").notNull().default(false),
  tested_at: timestamp("tested_at"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});
