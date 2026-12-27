# Millet Mom — Brand Website & E-Commerce Platform

Complete multi-page brand website, e-commerce storefront, Razorpay checkout, WhatsApp ordering integration, SEO foundation, analytics setup, and protected Admin Dashboard for **Millet Mom** (*Traditional goodness. Modern lifestyles.*).

## Pages Implemented
- `/` — Full brand homepage (announcement bar, hero, brand intro, featured product, verified highlights, how to prepare, recipes, genuine reviews, where to buy, `@milletmom_` Instagram, newsletter, footer)
- `/product` — Dedicated Health Mix Powder product detail page (gallery, pack variants, verified pricing, stock, cart/buy/WhatsApp, ingredients, nutrition, prep, storage, FAQs, reviews, recipes)
- `/pack-info` — Mobile-first packaging QR guide destination
- `/our-story` — Brand storytelling, mission, vision, quality approach, editable founder profile
- `/recipes` & `/recipes/[slug]` — Recipe discovery with search, category filters, structured Recipe JSON-LD, sample verification flags
- `/where-to-buy` — Online, WhatsApp, and verified South India retail store directory with city/PIN search
- `/contact` — Validated enquiry form (`POST /api/contact`), clickable `tel:` / `mailto:` / WhatsApp / Instagram, support FAQ
- `/checkout` — Delivery address validation, configurable shipping, Razorpay official Checkout integration (server order creation + HMAC-SHA256 verification), WhatsApp order request fallback
- `/order-confirmation/[orderNumber]` — Server-verified order status screen (never shows success for failed/cancelled payments)
- `/privacy-policy`, `/terms`, `/shipping-policy`, `/refund-policy` — Honest Indian DPDP-aware policy pages
- `/admin` — Protected Admin Dashboard (Overview, Product, Orders, Recipes, Reviews, Stores, FAQs, Enquiries & Subscribers, Settings)
- Custom 404 page, `/robots.txt`, `/sitemap.xml`

## Local Setup

1. Copy `.env.example` to `.env.local` and set at least your admin credentials for testing `/admin`:
   ```env
   ADMIN_SESSION_SECRET=replace-with-a-random-32-character-secret
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=your-strong-password
   ```
2. Run:
   ```bash
   npm install
   npm run dev
   ```
3. Visit `http://localhost:3000` (storefront) and `http://localhost:3000/admin` (admin dashboard).

## Razorpay Setup (Test & Live)
1. Create a Razorpay account and copy **Key ID** and **Key Secret**.
2. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env.local` and Vercel Environment Variables (never prefix the secret with `NEXT_PUBLIC_`).
3. Verify product pricing and tick **Pricing verified** in `/admin` > Product.
4. Orders are created server-side via `POST /api/orders/create` and verified server-side using HMAC-SHA256 + `crypto.timingSafeEqual` in `POST /api/orders/verify-payment`.

## Database Schema
- Full relational PostgreSQL schema covering all 15+ entities is provided in [`db/schema.sql`](db/schema.sql).
- Local development uses atomic JSON persistence in `data/millet-mom-store.json` (git-ignored).
- On Vercel serverless environments without `DATABASE_URL`, the app transparently warns inside `/admin` that `/tmp` storage is ephemeral until PostgreSQL is connected.

## Missing Real Business Information
See [`BUSINESS_INFO_REQUIRED.md`](BUSINESS_INFO_REQUIRED.md) for the complete checklist of real business details to supply via `/admin`.

## Deployment (Vercel)
1. Configure all environment variables from `.env.example` in Vercel Project Settings.
2. Push to the connected GitHub branch or run `npx vercel --prod`.
3. Verify `/robots.txt` and `/sitemap.xml`, then submit the sitemap in Google Search Console.
