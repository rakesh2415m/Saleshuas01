import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** People who can sign in to /admin. Roles: owner (everything), editor (content), sales (requests only). */
export const admins = pgTable(
  "admins",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("editor"),
    active: boolean("active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("admins_email_idx").on(t.email)],
);

/** Demo requests and contact messages from the website. */
export const enquiries = pgTable(
  "enquiries",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(), // demo | contact
    status: text("status").notNull().default("new"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    company: text("company"),
    role: text("role"),
    city: text("city"),
    customerType: text("customer_type"), // builder | broker_firm | agent | other
    teamSize: text("team_size"),
    interest: text("interest"), // close | keys | both | partner | other
    topic: text("topic"), // contact form topic
    preferredDate: text("preferred_date"),
    preferredSlot: text("preferred_slot"),
    message: text("message"),
    assignedTo: integer("assigned_to"),
    demoAt: timestamp("demo_at", { withTimezone: true }),
    source: jsonb("source").$type<Record<string, string>>(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("enquiries_status_idx").on(t.status), index("enquiries_created_idx").on(t.createdAt)],
);

/** Activity on a request: notes, status changes, assignments. */
export const enquiryNotes = pgTable(
  "enquiry_notes",
  {
    id: serial("id").primaryKey(),
    enquiryId: integer("enquiry_id").notNull(),
    adminId: integer("admin_id"),
    kind: text("kind").notNull().default("note"), // note | status | assign | system
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("enquiry_notes_enquiry_idx").on(t.enquiryId)],
);

/** Blog posts and customer stories. */
export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    type: text("type").notNull().default("blog"), // blog | story
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    body: text("body").notNull().default(""),
    coverUrl: text("cover_url"),
    author: text("author"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    meta: jsonb("meta").$type<StoryMeta>().notNull().default({}),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("posts_type_slug_idx").on(t.type, t.slug)],
);

export type StoryMeta = {
  company?: string;
  city?: string;
  logoUrl?: string;
  quote?: string;
  quoteBy?: string;
  results?: { value: string; label: string }[];
};

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category").notNull().default("General"),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  team: text("team").notNull().default(""),
  location: text("location").notNull().default("Bengaluru"),
  type: text("type").notNull().default("Full-time"),
  summary: text("summary").notNull().default(""),
  body: text("body").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Logos shown in "Trusted by" (customers) and "Works with" (integrations). */
export const logos = pgTable("logos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  link: text("link"),
  group: text("group").notNull().default("customer"), // customer | integration
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Key-value settings: "pricing", "site". Values are JSON. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: integer("updated_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Every admin change, for accountability. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    adminId: integer("admin_id"),
    action: text("action").notNull(),
    target: text("target"),
    detail: jsonb("detail"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

/** Uploaded files when S3 is not configured (local development). */
export const uploads = pgTable("uploads", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  mime: text("mime").notNull(),
  data: text("data").notNull(), // base64
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
