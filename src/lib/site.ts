/** Site-wide settings. Edited in Admin → Settings. */
export type SiteSettings = {
  contactEmail: string;
  salesPhone: string;
  whatsapp: string;
  address: string;
  onboardingTime: string;
  crmLoginUrl: string;
  promoOn: boolean;
  promoText: string;
  notifyEmails: string; // comma separated, gets an email for each new request
  autoReply: boolean; // send a thank-you email to the person who asked for a demo
  linkedin: string;
  instagram: string;
  youtube: string;
};

export const defaultSite: SiteSettings = {
  contactEmail: "hello@saleshaus.in",
  salesPhone: "",
  whatsapp: "",
  address: "Bengaluru, Karnataka, India",
  onboardingTime: "2 to 3 weeks",
  crmLoginUrl: "https://app.saleshaus.in",
  promoOn: true,
  promoText: "Founding builder offer: ₹1,499 per user, locked for 2 years, for the first 10 builders",
  notifyEmails: "",
  autoReply: true,
  linkedin: "",
  instagram: "",
  youtube: "",
};
