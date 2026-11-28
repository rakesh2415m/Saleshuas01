# Saleshaus website

The public website (saleshaus.in) and its admin panel, in one Next.js 15 + TypeScript app.

- **Website**: Home, Pricing (with calculator), Close, Keys, Hausi AI, Channel partners, Customer portal, For brokers, Book a demo, Contact, About, Careers, Blog, Customer stories, Help, Security and legal pages.
- **Forms**: demo requests and contact messages are saved in the database, with spam protection (hidden field, timing check, rate limits, duplicate merge), an email alert to the team and a thank-you email to the person (AWS SES).
- **Admin panel** at `/admin`: requests (status, owner, demo time, notes, CSV export), blog, customer stories, FAQs, jobs, logos, prices, settings, team and an activity log.

The CRM login is **not** part of this app. "Log in" in the header links to the CRM's own login page, set in Admin → Settings.

## Run it locally

```bash
npm install
cp .env.example .env.local     # optional for local work
npm run dev                    # http://localhost:3000
```

With no `DATABASE_URL`, the app uses a built-in Postgres-compatible database stored in `.data/`. The first admin is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (default `admin@saleshaus.local` / `saleshaus-admin` in development; change it at once).

## Where things live

| What | Where |
| --- | --- |
| Pages | `src/app/(site)/…` |
| Admin panel | `src/app/admin/…`, server actions in `src/app/admin/actions/` |
| Form API | `src/app/api/enquiry/route.ts`, logic in `src/lib/enquiry.ts` |
| Database tables | `src/lib/db/schema.ts`, migrations in `drizzle/` (run on start) |
| First content (FAQs, blog posts) | `src/lib/db/seed.ts`, loaded once into an empty database |
| Default prices | `src/lib/pricing.ts` (live prices are edited in Admin → Prices) |
| Legal text | `src/lib/legal.ts` (drafts: lawyer review needed) |
| Styles | `src/app/base.css` (from the first site), `src/app/site.css`, `src/app/admin/admin.css` |

To change the database: edit `schema.ts`, run `npm run db:generate`, commit the new file in `drizzle/`.

See **DEPLOY.md** for putting it on AWS.
