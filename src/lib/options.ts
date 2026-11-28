/** Choices used by the website forms and the admin panel. */
export const STATUSES = [
  { id: "new", label: "New", tone: "vio" },
  { id: "contacted", label: "Contacted", tone: "sky" },
  { id: "scheduled", label: "Demo scheduled", tone: "gold" },
  { id: "done", label: "Demo done", tone: "pink" },
  { id: "won", label: "Won", tone: "green" },
  { id: "lost", label: "Lost", tone: "gray" },
  { id: "spam", label: "Spam", tone: "gray" },
] as const;
export type Status = (typeof STATUSES)[number]["id"];
export const statusLabel = (s: string) => STATUSES.find((x) => x.id === s)?.label ?? s;

export const CUSTOMER_TYPES = [
  { id: "builder", label: "Builder or developer" },
  { id: "broker_firm", label: "Broker firm" },
  { id: "agent", label: "Individual agent" },
  { id: "other", label: "Something else" },
];
export const TEAM_SIZES = ["1–4", "5–19", "20–49", "50–99", "100+"];
export const INTERESTS = [
  { id: "close", label: "Sales CRM (Close)" },
  { id: "keys", label: "Post-Sales CRM (Keys)" },
  { id: "both", label: "Both" },
  { id: "partner", label: "CRM for brokers (Partner)" },
  { id: "unsure", label: "Not sure yet" },
];
export const SLOTS = ["Morning (10 am – 1 pm)", "Afternoon (1 – 4 pm)", "Evening (4 – 7 pm)"];
export const TOPICS = ["Sales", "Support", "Partnerships", "Careers", "Media", "Something else"];
export const FAQ_CATEGORIES = ["General", "Pricing", "Security", "Partners", "Hausi"];
export const labelOf = (list: { id: string; label: string }[], id?: string | null) => list.find((x) => x.id === id)?.label ?? id ?? "";
