import { sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";
import { defaultPricing } from "../pricing";
import { defaultSite } from "../site";
import { hashPassword } from "../password";

type DB = PostgresJsDatabase<typeof schema>;

const FAQS: { category: string; question: string; answer: string }[] = [
  { category: "General", question: "Can we buy only the Post-Sales CRM?", answer: "Yes. Saleshaus Close (Sales) and Saleshaus Keys (Post-Sales) are sold separately, and you can add the other one at any time. A user who works in both pays the combined price." },
  { category: "General", question: "How long does setup take?", answer: "Usually 2 to 3 weeks, including importing your projects, inventory and old leads, and training your team. Founding builders and yearly plans get onboarding free." },
  { category: "General", question: "Can we import our leads from Excel or another CRM?", answer: "Yes. Send us your Excel or CSV files, or an export from your current CRM, and we import leads, inventory and bookings during onboarding." },
  { category: "General", question: "Which lead sources connect to Saleshaus?", answer: "Property portals such as 99acres, MagicBricks and Housing.com, Facebook and Instagram lead ads, Google Ads, your website forms, landing pages built in Saleshaus, walk-ins and channel partners." },
  { category: "Pricing", question: "What does \"founding builder\" mean?", answer: "The first 10 builders who sign up get ₹1,499 per user for Close or Keys and ₹2,299 for Close + Keys, at any team size, locked for 2 years. They also get onboarding free and pay ₹3,499 a month for Channel partners." },
  { category: "Pricing", question: "Why is there a minimum of 5 users?", answer: "Close works best for a full sales team: pre-sales, sales and site visit staff. Smaller teams can still start with 5 users and add more later. Keys has a minimum of 3 users." },
  { category: "Pricing", question: "What happens when we run out of credits?", answer: "Hausi and Saleshaus emails pause until someone tops up. Everything else keeps working: leads, calls, WhatsApp, reminders and customer emails." },
  { category: "General", question: "What is the customer portal?", answer: "A login for your buyers to see their unit, payment schedule, receipts, documents and construction progress, and to raise service requests. It is included in Keys." },
  { category: "Pricing", question: "How long is the founding price locked?", answer: "For 2 years from your start date, for the first 10 builders, at any team size." },
  { category: "Pricing", question: "How is the price per user worked out?", answer: "By your total number of paid users: ₹1,999 per user for 5 to 19 users, ₹1,799 for 20 to 49, and ₹1,599 for 50 or more. Every user pays the same rate. Admins are ordinary users, with no extra admin fee." },
  { category: "Pricing", question: "Is there a discount for paying yearly?", answer: "Yes. Pay yearly and you pay for 10 months and get 12. Yearly plans also get onboarding and data import free." },
  { category: "Pricing", question: "How do Hausi AI and email credits work?", answer: "1 credit is ₹1, bought in prepaid packs. Hausi actions and emails use credits; WhatsApp and SMS go through your own providers and cost nothing on Saleshaus. Every builder gets 500 free credits to start, and admins choose who can use Hausi, with a daily limit per person." },
  { category: "Security", question: "Where is our data stored?", answer: "In India, on AWS in Mumbai, with encrypted backups. Your data is never shared with other builders." },
  { category: "Security", question: "Does Hausi read our customers' KYC?", answer: "No. Hausi has no access to customer documents. PAN, Aadhaar, card and bank numbers are masked before anything reaches Hausi." },
  { category: "Security", question: "Who can see buyer documents?", answer: "Only the roles you allow. KYC is encrypted, every view and download is logged, and you can restrict a unit's documents to named people." },
  { category: "Partners", question: "Do channel partners pay to use our partner portal?", answer: "No. Partner logins on your portal are free and unlimited. You pay for the Channel partners add-on, which covers unlimited partners and projects." },
  { category: "Partners", question: "Is there a CRM for broker firms?", answer: "Yes, Saleshaus Partner. It has everything builders get in Close, plus projects from many builders, commission rules, bills with or without GST, and TDS tracking." },
  { category: "Hausi", question: "Which languages does Hausi understand?", answer: "English, Hindi and Hinglish, with more Indian languages planned." },
];

const POSTS: { slug: string; title: string; excerpt: string; tags: string[]; body: string }[] = [
  {
    slug: "stop-losing-portal-leads",
    title: "Why builders lose portal leads, and how to stop it",
    excerpt: "Most leads from 99acres, MagicBricks and Facebook go cold in the first hour. Here is a simple process that fixes it.",
    tags: ["Sales", "Leads"],
    body: `Most real estate teams in India buy leads from three or four places: property portals, Facebook and Instagram ads, Google, and channel partners. The money goes out every month. The leads come in. And then a large share of them are never called properly.

## Where leads get lost

- **Nobody owns the lead.** It lands in a shared inbox or a WhatsApp group, and everyone assumes someone else will call.
- **The first call is late.** A buyer who filled three portal forms in an evening will talk to whichever builder calls first.
- **Duplicates waste time.** The same person enquires on two portals and gets called by two executives, or by none.
- **Follow-ups live in notebooks.** When an executive leaves, their leads leave with them.

## A process that works

1. **One inbox for every source.** Every enquiry lands in one list, tagged with its source and campaign.
2. **Assign in seconds.** Round robin, by project or by language, so every lead has an owner straight away.
3. **Call within 5 minutes.** Set it as the team's rule, and measure it.
4. **Check for duplicates on arrival.** Match on phone number before anyone calls.
5. **Never leave a lead without a next step.** Every lead has a follow-up date until it is booked or closed as lost.
6. **Look at source-wise bookings, not leads.** Spend more where bookings come from, not where leads are cheapest.

## How Saleshaus helps

Saleshaus Close brings portal, ad, website and partner leads into one list, assigns them automatically, checks duplicates, and reminds your team of every follow-up. Owners see bookings by source, so ad money goes where it works.`,
  },
  {
    slug: "demand-letters-without-excel",
    title: "Construction-linked demand letters without the Excel sheet",
    excerpt: "How Post-Sales teams can raise stage-wise demands, track collections and reduce follow-up calls.",
    tags: ["Post-Sales", "Collections"],
    body: `For most builders, collections run on an Excel sheet that one person understands. When a construction stage is completed, someone works out each buyer's due amount, writes demand letters, emails them and then follows up by phone.

## What goes wrong

- Amounts are typed by hand, so mistakes slip in, especially with GST, TDS and loan disbursements.
- Buyers with home loans need letters in the bank's format, which takes extra time.
- Nobody can quickly see who has paid, who is late and by how much.

## A better way

1. **Set the payment plan once per project.** Each stage and its percentage of the agreement value.
2. **Mark a stage as completed.** Demand letters for every unit at that stage are generated together, with the right amounts.
3. **Send by email and share by WhatsApp.** Buyers get the letter and a payment link or bank details.
4. **Record payments as they arrive.** Receipts are generated and the balance updates.
5. **Remind automatically.** Gentle reminders go out before and after the due date.

## How Saleshaus helps

Saleshaus Keys keeps the payment plan, agreement value and loan details for every unit, generates stage-wise demand letters, tracks collections and TDS, and shows owners what is due, received and overdue for each project.`,
  },
  {
    slug: "channel-partner-portal-guide",
    title: "Running channel partners without the WhatsApp chaos",
    excerpt: "Duplicate claims, protection periods and commission disputes cost builders time and trust. A partner portal fixes most of it.",
    tags: ["Channel partners"],
    body: `Channel partners bring a large share of bookings for many builders. Managing them over WhatsApp and phone calls creates the same problems again and again.

## The usual problems

- **Duplicate claims.** Two partners, or a partner and your own team, claim the same buyer.
- **No clear protection period.** Partners don't know how long a registered lead is theirs.
- **Commission disputes.** Rates, slabs and payout stages are agreed verbally and remembered differently.
- **Slow updates.** Partners call your team to ask about site visits and bookings.

## What a partner portal changes

1. **Partners register leads themselves**, and the duplicate check runs at once.
2. **Protection days are set per project**, so everyone knows the rules.
3. **Partners see the status** of their leads: site visit done, booked, agreement signed.
4. **Commission rules are written down per project**, and partner invoices are raised against real milestones.

## How Saleshaus helps

The Channel partners add-on gives your partners a free login to your portal, with duplicate rules and approvals, protection days, commissions and partner invoices. Broker firms that want their own CRM can use Saleshaus Partner.`,
  },
];

export async function seed(db: DB) {
  const { admins, settings, faqs, posts, jobs } = schema;

  // First admin, from environment variables
  const [{ n: adminCount }] = await db.select({ n: sql<number>`count(*)::int` }).from(admins);
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@saleshaus.local").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "saleshaus-admin";
    if (!process.env.ADMIN_PASSWORD) console.warn(`[saleshaus] No ADMIN_PASSWORD set. Created ${email} with the development password.`);
    await db.insert(admins).values({ name: process.env.ADMIN_NAME || "Owner", email, passwordHash: await hashPassword(password), role: "owner" });
  }

  const existing = await db.select({ key: settings.key }).from(settings);
  const keys = new Set(existing.map((r) => r.key));
  if (!keys.has("pricing")) await db.insert(settings).values({ key: "pricing", value: defaultPricing });
  if (!keys.has("site")) await db.insert(settings).values({ key: "site", value: defaultSite });
  if (keys.has("seeded")) return;

  await db.insert(faqs).values(FAQS.map((f, i) => ({ ...f, sort: i })));
  const now = Date.now();
  await db.insert(posts).values(
    POSTS.map((p, i) => ({ ...p, type: "blog", author: "Saleshaus team", published: true, publishedAt: new Date(now - i * 9 * 86400000) })),
  );
  await db.insert(posts).values({
    type: "story",
    slug: "sample-story",
    title: "Sample: how a Bengaluru builder sold out Tower B",
    excerpt: "A template for your first customer story. Replace every detail with a real customer's words, with their permission, before publishing.",
    body: "## The challenge\n\nWrite what the builder struggled with before Saleshaus, in their words.\n\n## What they did\n\nDescribe how they set up Close, Keys or the partner portal.\n\n## The results\n\nUse only numbers the customer has confirmed.",
    author: "Saleshaus team",
    meta: { company: "Customer name", city: "City", quote: "A real quote from the customer goes here.", quoteBy: "Name, role", results: [{ value: "—", label: "Result the customer confirmed" }] },
    published: false,
  });
  await db.insert(jobs).values([
    { title: "Customer Success Manager", team: "Customer success", location: "Bengaluru", type: "Full-time", summary: "Onboard builders, train their teams and make sure they get value from Saleshaus.", body: "## What you'll do\n\n- Run onboarding and data import for new builders\n- Train sales and CRM teams\n- Be the first call for questions\n\n## What we look for\n\n- 2+ years in real estate sales, CRM or SaaS support\n- English and Kannada or Hindi", published: false },
    { title: "Full-stack Engineer (Node.js, React)", team: "Engineering", location: "Bengaluru or remote in India", type: "Full-time", summary: "Build the CRM that runs sales and handover for Indian builders.", body: "## What you'll do\n\n- Build features across Close, Keys and Hausi AI\n- Own them from design to production on AWS\n\n## What we look for\n\n- 3+ years with TypeScript, Node.js and React\n- Care for clean, simple products", published: false },
  ]);
  await db.insert(settings).values({ key: "seeded", value: true });
}
