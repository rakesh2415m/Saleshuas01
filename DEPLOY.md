# Deploying the Saleshaus website on AWS (ap-south-1, Mumbai)

> For the CRM developer. This app is separate from the CRM: its own database, its own small server. Keep everything in **ap-south-1**.

## 1. What it needs

| Need | AWS service | Notes |
| --- | --- | --- |
| Run the Next.js server | **AWS Amplify Hosting** (simplest) or **ECS Fargate** / App Runner with the Dockerfile below | Node 20+. `next build` produces a standalone server (`output: "standalone"`). |
| Database | **RDS PostgreSQL 16** | A small `db.t4g.micro` is enough. A separate database (e.g. `saleshaus_web`) on the CRM's RDS instance is also fine. Tables are created automatically on first start. |
| Emails | **SES** in ap-south-1 | Verify the domain `saleshaus.in` (DKIM), move SES out of sandbox, sender e.g. `hello@saleshaus.in`. |
| Images uploaded in the admin (logos, blog covers) | **S3** bucket + **CloudFront** | Optional. Without S3 they are stored in the database and served from `/uploads/…`. |
| Domain and HTTPS | Route 53 + ACM | `www.saleshaus.in` → the app. Redirect the bare domain to `www`. |

## 2. Environment variables

| Name | Required | Example |
| --- | --- | --- |
| `DATABASE_URL` | yes | `postgres://saleshaus_web:…@….ap-south-1.rds.amazonaws.com:5432/saleshaus_web` (SSL is used automatically) |
| `SESSION_SECRET` | yes | 48+ random characters: `openssl rand -base64 48`. Admin sign-in refuses to work without it. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | first start only | Creates the first owner account if no admin exists. Remove the password from the environment after the first sign-in. |
| `SITE_URL` | yes | `https://www.saleshaus.in` |
| `AWS_REGION` | yes | `ap-south-1` |
| `SES_FROM` | for emails | `Saleshaus <hello@saleshaus.in>` |
| `S3_BUCKET`, `S3_PUBLIC_URL` | optional | `saleshaus-web-uploads`, `https://cdn.saleshaus.in` |

Give the app's IAM role only: `ses:SendEmail` (from the verified identity) and `s3:PutObject` on `arn:aws:s3:::<bucket>/*`. Store secrets in Secrets Manager or Amplify's secret environment variables, never in the repository.

## 3. Option A: Amplify Hosting

1. Amplify → Host web app → connect the Git repository and branch.
2. Build settings: Amplify detects Next.js. Node 20. Build command `npm ci && npm run build`.
3. Add the environment variables above.
4. Put RDS in a VPC the Amplify compute can reach (or use RDS with a security group allowing the Amplify egress), with SSL on.
5. Add the custom domain `www.saleshaus.in`.

## 4. Option B: container (ECS Fargate or App Runner)

```Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/drizzle ./drizzle
EXPOSE 3000
CMD ["node", "server.js"]
```

Run 1 task (0.5 vCPU, 1 GB) behind an ALB with the ACM certificate. Health check path: `/robots.txt`.

## 5. After the first deploy

1. Open `https://www.saleshaus.in/admin`, sign in with the first owner account, then change the password in **My account**.
2. **Settings**: contact email, sales phone, WhatsApp, alert emails for new requests, CRM login URL (where "Log in" goes).
3. **Prices**: check they match the Saleshaus console → Pricing.
4. **Team**: add sales people with the `sales` role (requests only) and editors for content.
5. Send a test demo request from `/demo` and check the alert email arrives.

## 6. Security notes

- Admin sessions are signed cookies (HS256, 7 days, HttpOnly, Secure in production). `/admin` and `/api/admin` are blocked by middleware without a valid session, and every admin page and action checks the role again on the server.
- Passwords are hashed with scrypt. Sign-in is rate limited per IP and per email.
- The public form endpoint `/api/enquiry` validates every field, rejects bodies over 20 KB, uses a hidden field and a timing check against bots, rate limits per IP and per email, and merges repeat requests from the same email within 24 hours.
- The rate limiter is in memory. With more than one server task, put AWS WAF rate-based rules in front of `/api/enquiry` and `/admin/login`.
- CSV exports protect against spreadsheet formula injection.
- Every admin change is written to the activity log.

## 7. Later: sending requests into the CRM

When the CRM has a public lead endpoint, add a call in `notify()` in `src/lib/enquiry.ts` to create a lead there (source "Website", campaign from `source.utm_campaign`). The website keeps its own copy for the admin panel.
