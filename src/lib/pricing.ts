/** Website pricing. Edited in Admin → Prices. Keep in line with Saleshaus console → Pricing. */
export type Tier = { min: number; max: number | null; close: number; keys: number; both: number };

export type Pricing = {
  founding: {
    enabled: boolean;
    slotsTotal: number;
    slotsTaken: number;
    lockYears: number;
    close: number;
    keys: number;
    both: number;
    channelPartners: number;
  };
  tiers: Tier[];
  minUsers: { close: number; keys: number };
  keysOnSale: boolean;
  channelPartners: number;
  extraLeadPrice: number; // ₹ per lead, charged once, for leads above freeLeads
  freeLeads: number;
  onboarding: number;
  yearlyMonthsCharged: number;
  quarterlyDiscount: number; // percent off for quarterly billing
  broker: { firmPerUser: number; firmMinUsers: number; agent: number };
  credits: { packs: { price: number; credits: number }[]; trialBuilder: number; trialBroker: number; emailsPerCredit: number };
};

export const defaultPricing: Pricing = {
  founding: { enabled: true, slotsTotal: 10, slotsTaken: 0, lockYears: 2, close: 1499, keys: 1499, both: 2299, channelPartners: 3499 },
  tiers: [
    { min: 5, max: 19, close: 1999, keys: 1999, both: 2999 },
    { min: 20, max: 49, close: 1799, keys: 1799, both: 2699 },
    { min: 50, max: null, close: 1599, keys: 1599, both: 2399 },
  ],
  minUsers: { close: 5, keys: 3 },
  keysOnSale: false,
  channelPartners: 4999,
  extraLeadPrice: 0.25,
  freeLeads: 100000,
  onboarding: 24999,
  yearlyMonthsCharged: 10,
  quarterlyDiscount: 5,
  broker: { firmPerUser: 999, firmMinUsers: 3, agent: 799 },
  credits: {
    packs: [
      { price: 2000, credits: 2000 },
      { price: 5000, credits: 5250 },
      { price: 10000, credits: 11000 },
      { price: 25000, credits: 28750 },
    ],
    trialBuilder: 500,
    trialBroker: 100,
    emailsPerCredit: 20,
  },
};

export const creditRates: { use: string; credits: string }[] = [
  { use: "Email sent by Saleshaus", credits: "1 per 20 emails" },
  { use: "Hausi rewrite, message check", credits: "1" },
  { use: "Hausi draft, summary", credits: "2" },
  { use: "Hausi ask, property match", credits: "4" },
  { use: "Hausi report", credits: "8" },
  { use: "Hausi call review", credits: "4 per call minute" },
  { use: "Call coaching report", credits: "10 per person per week" },
  { use: "Hausi Live (during the call)", credits: "6 per minute" },
  { use: "WhatsApp and SMS (your own providers)", credits: "0" },
  { use: "Notifications, reminders, customer emails", credits: "0" },
];

/** ₹ with Indian digit grouping, e.g. 125000 → ₹1,25,000 */
export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function tierFor(p: Pricing, users: number): Tier {
  return p.tiers.find((t) => users >= t.min && (t.max === null || users <= t.max)) ?? p.tiers[0];
}

export type Quote = {
  perUser: number;
  users: number;
  billedUsers: number;
  seats: number;
  cp: number;
  monthly: number;
  quarterly: number;
  yearly: number;
  onboarding: number;
  tierLabel: string;
};

export function quote(
  p: Pricing,
  opts: { plan: "close" | "keys" | "both"; users: number; channelPartners: boolean; founding: boolean; yearly: boolean; quarterly?: boolean },
): Quote {
  const min = opts.plan === "keys" ? p.minUsers.keys : p.minUsers.close;
  const billedUsers = Math.max(opts.users, min);
  const tier = tierFor(p, billedUsers);
  const perUser = opts.founding && p.founding.enabled ? p.founding[opts.plan] : tier[opts.plan];
  const seats = billedUsers * perUser;
  const cp = opts.channelPartners ? (opts.founding && p.founding.enabled ? p.founding.channelPartners : p.channelPartners) : 0;
  const monthly = seats + cp;
  const yearly = monthly * p.yearlyMonthsCharged;
  const quarterly = monthly * 3 * (1 - (p.quarterlyDiscount ?? 5) / 100);
  const onboarding = opts.founding || opts.yearly ? 0 : p.onboarding;
  const tierLabel = opts.founding && p.founding.enabled ? "Founding price" : `${tier.min}${tier.max ? "–" + tier.max : "+"} users`;
  return { perUser, users: opts.users, billedUsers, seats, cp, monthly, quarterly, yearly, onboarding, tierLabel };
}
