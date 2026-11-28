/**
 * Legal pages. DRAFTS: have a lawyer review them before launch, and fill every [BRACKETED] item.
 * Edit the text here; it is rendered as Markdown.
 */
export const LEGAL_UPDATED = "28 November 2026";

export const LEGAL_DOCS: Record<string, { title: string; description: string; body: string }> = {
  privacy: {
    title: "Privacy policy",
    description: "How Saleshaus collects, uses and protects personal data.",
    body: `This policy explains how Saleshaus Private Limited ("Saleshaus", "we") handles personal data on this website and in the Saleshaus platform. We follow the Digital Personal Data Protection Act, 2023 and the rules made under it.

## Who we are

Saleshaus Private Limited, [REGISTERED ADDRESS], Bengaluru, Karnataka, India. Email: [CONTACT EMAIL].

## Two roles

- **On this website** we decide why and how your data is used (we are the data fiduciary).
- **Inside the Saleshaus platform**, our customers (builders, broker firms and agents) decide what data about their buyers, leads and partners goes in. We process it on their behalf and only on their instructions (we are their data processor).

## What we collect on this website

- **Details you give us** in the demo and contact forms: name, phone number, email, company, role, city, team size, your message and your preferences.
- **Technical details**: IP address, browser, pages visited and the link that brought you here (including campaign tags such as utm_source).

## Why we use it

- To reply to you, arrange a demo and send you a quote.
- To keep a record of our conversations with you.
- To protect the website from spam and misuse.
- With your consent, to send you product updates. You can opt out at any time.

We rely on your consent, which you give when you submit a form, and on legitimate uses allowed by law.

## Who we share it with

We use trusted service providers to run our business, such as cloud hosting (Amazon Web Services, India) and email delivery. They may only use your data to provide their service to us. We do not sell personal data.

## Where it is stored

In India, on Amazon Web Services in the Mumbai region.

## How long we keep it

Demo and contact requests are kept for up to [24 MONTHS] after our last conversation, unless you become a customer or ask us to delete them sooner.

## Your rights

You can ask to see, correct or delete your personal data, withdraw consent, and nominate someone to act for you. Write to our Grievance Officer below. We reply within [30 DAYS]. If you are not satisfied, you may complain to the Data Protection Board of India.

## Grievance Officer

[NAME], Saleshaus Private Limited, [ADDRESS]. Email: [GRIEVANCE EMAIL].

## Changes

We will post any changes on this page with a new date.`,
  },
  terms: {
    title: "Terms of service",
    description: "The terms for using the Saleshaus website and platform.",
    body: `These terms apply to the Saleshaus website and the Saleshaus platform, provided by Saleshaus Private Limited ("Saleshaus", "we"). By using them you agree to these terms. If you sign up on behalf of a company, you confirm you can bind that company.

## The service

Saleshaus provides cloud software for real estate sales and post-sales (Saleshaus Close, Saleshaus Keys, Hausi AI, the Channel partners add-on and Saleshaus Partner). Features may change as we improve the product.

## Accounts

You are responsible for your users, their logins and what they do in your account. Tell us at once if you think an account has been misused.

## Your data

You own the data you put into Saleshaus. You give us permission to store and process it only to provide the service to you. You are responsible for having the right to collect your buyers', leads' and partners' data and for telling them how you use it. You can export your data at any time.

## Acceptable use

Do not use Saleshaus to send spam, break the law, upload harmful code, or try to access data that is not yours.

## Hausi AI

Hausi's suggestions are drafts. Check them before you send or rely on them. Hausi does not receive customer identity documents.

## Fees

Prices are on our pricing page or in your order. Credits for Hausi AI and email are prepaid and valid for 12 months. Fees are exclusive of taxes, which are added where they apply. If a payment is overdue by more than [15 DAYS], we may pause the account after notice.

## Ending the service

See our refunds and cancellation policy. After an account ends we keep your data for [30 DAYS] so you can export it, then delete it, unless the law requires us to keep it longer.

## Liability

We work hard to keep Saleshaus available and secure, but the service is provided as is. To the extent the law allows, our total liability is limited to the fees you paid in the [12 MONTHS] before the claim, and we are not liable for indirect losses.

## Law and courts

These terms are governed by the laws of India. The courts in Bengaluru, Karnataka have jurisdiction.

## Contact

[CONTACT EMAIL]`,
  },
  refunds: {
    title: "Refunds and cancellation",
    description: "How cancellations, refunds and credits work at Saleshaus.",
    body: `## Monthly plans

[YOUR POLICY. Suggested: You can cancel at any time from your admin panel or by writing to us. Your plan runs until the end of the month you have paid for and is not renewed. Months already paid for are not refunded.]

## Yearly plans

[YOUR POLICY. Suggested: Yearly plans are paid in advance at a discount and run until the end of the year. You can cancel renewal at any time. If you cancel within the first [14 DAYS] of your first yearly plan, we refund the unused months minus any onboarding fee.]

## Credit packs

Credits for Hausi AI and email are prepaid and valid for 12 months from purchase. Unused credits are not refunded, except where the law requires.

## Onboarding

The onboarding and data import fee is not refundable once onboarding has started.

## Payment errors

If you were charged twice or charged the wrong amount, write to us within 30 days. We refund confirmed errors to the original payment method within [7 WORKING DAYS].

## How to ask

Email [CONTACT EMAIL] with your company name and invoice number.`,
  },
  cookies: {
    title: "Cookie policy",
    description: "The cookies used on the Saleshaus website.",
    body: `## What we use

This website uses only the cookies it needs to work:

- **Admin sign-in**: keeps our own team signed in to the website admin panel. It is not set for visitors.
- **Security**: protects the forms against spam and misuse.

We do not use advertising cookies. If we add analytics in the future, we will update this page and ask for your consent where needed.

## Controlling cookies

You can block or delete cookies in your browser settings. The website will still work for visitors.

## Contact

[CONTACT EMAIL]`,
  },
};
