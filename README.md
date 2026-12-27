# SLEEK storefront

Next.js 15 / React 19 / TypeScript / Tailwind, Prisma and PostgreSQL. A responsive storefront and admin starter for SNP International. The included catalogue, prices and images are **demo data**, not verified product listings. Unsplash photos are illustrative and may not depict the exact product. Replace them with licensed, accurate product photography before launch. The tagline is supplied by the brand, not a verified sales claim.

## Run locally

1. Install Node.js 22+, npm and PostgreSQL 15+. Create an empty database named `sleek`.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` and a random `SESSION_SECRET` of at least 32 characters. Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` (12–72 characters) to seed an administrator. Never commit secrets.
3. Run `npm install`, `npm run db:push`, then `npm run seed`.
4. Run `npm run dev` and open http://localhost:3000. Admin is at `/admin`; sign in with the seeded account. Seeding is repeatable and does not overwrite existing products or passwords.
5. For a production build run `npm run build` then `npm start`.

## Configuration

- `NEXT_PUBLIC_SITE_URL`: canonical origin, no trailing slash.
- Razorpay: set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to a matching **test** key pair. Without both, checkout creates a DEMO order and takes no payment. The server returns the public key to the checkout widget; the secret stays server-side. Do not use live credentials until the production readiness work below is complete. `NEXT_PUBLIC_RAZORPAY_KEY_ID` is reserved and not required.
- Cloudinary: set the cloud name, API key and API secret to enable authenticated admin image uploads. Images can also be supplied as URLs.
- Google Analytics: set `NEXT_PUBLIC_GA_ID` to enable the Google tag. Obtain any required consent before enabling it.
- Admin → Banners & settings: set `phone`, `email`, `whatsapp` (international digits including country code), `heroHeading`, `heroDescription`, and policy keys matching the exact page titles. No phone or email is fabricated. WhatsApp links appear only when configured. The map link searches the supplied address.
- Admin product prices are integer paise. Stock is an integer. Demo products are labelled. Product images and categories can be managed in the dashboard.

## Project structure

- `app/`: storefront routes, account, admin, policies, API routes, sitemap and robots.
- `components/`: navigation, product cards, cart, forms and admin UI.
- `lib/`: database client, authentication, validated server actions and settings.
- `prisma/`: PostgreSQL schema and demo seed.

## Checkout and data

The server recalculates prices and reserves stock transactionally. Razorpay checkout verifies the returned signature before marking an order paid. Demo orders do not collect payment. Orders for signed-in customers appear in account history. Order status is updated by an administrator. Shipping is currently a **demo flat rate of ₹0**. Guest customers should retain their order ID; guest self-service tracking is not implemented. Product options, full shipping rules, automated refund/cancellation workflows and transactional email are not implemented.

## Deployment

Use a Node.js hosting service with a managed PostgreSQL database and HTTPS. Set the environment variables in the hosting dashboard, including the public site URL, and configure Cloudinary and Razorpay test keys. Run `npm ci` (after generating and committing a lockfile with `npm install`), `npx prisma generate`, and `npm run build` as the build command; run `npm start` as the start command. For initial staging only, run `npm run db:push` and `npm run seed` against the intended database. Use reviewed, versioned Prisma migrations and backups for production instead of `db push`. Set a strong unique admin password and remove seed credentials from deployment configuration after provisioning.

## Before accepting real orders

This is a working project foundation, **not a production-certified store**. Verify the build and test the full flow in your environment. In particular:

- Replace all demo products, imagery and prices; add real product specifications, variant selection, stock rules, and shipping rates.
- Obtain approved legal policies, business contact details, and genuine reviews. Policy pages deliberately show a pending notice until configured. No reviews or sales statistics are seeded.
- Implement payment webhooks with signature verification, reconciliation and idempotency; verify captured payment status server-side. Handle abandoned/failed payments, release reserved inventory, implement expiry and prevent duplicate orders. The current reservation does not automatically release on failure. Do not rely on browser callbacks alone.
- Add rate limiting, email verification, password reset, session revocation, CSRF/origin review, monitoring, audit logs, privacy/consent controls and a security review. Configure a transactional email provider and guest tracking if needed.
- Test accessibility, mobile layouts, checkout, database backups and restore, payment failure and refund scenarios. Configure production tax and shipping calculations and obtain business/legal approval before launch.

Admin access is enforced server-side; passwords are hashed with bcrypt and sessions use signed, HTTP-only cookies. This does not replace a production security review. Reviews can be inserted through a trusted database workflow and approved in the dashboard; only approved reviews are displayed. Best sellers are calculated from paid/fulfilled orders and exclude demo products.
