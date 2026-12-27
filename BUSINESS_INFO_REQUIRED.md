# Business Information Required — Millet Mom

To uphold strict honesty and accuracy, this platform **does not fabricate** prices, ingredients, nutritional facts, certifications, customer reviews, retail store addresses, phone numbers, emails, or team profiles.

Supply and publish each item below through the **Admin Dashboard (`/admin`)** or environment variables (`.env.local` / Vercel Environment Variables).

## 1. Contact & Brand Identity
- [ ] **WhatsApp business number** (`91XXXXXXXXXX`, digits only) — Admin > Settings or `NEXT_PUBLIC_WHATSAPP_NUMBER`
- [ ] **Business email address** — Admin > Settings or `NEXT_PUBLIC_BUSINESS_EMAIL`
- [ ] **Support phone number** — Admin > Settings or `NEXT_PUBLIC_SUPPORT_PHONE`
- [ ] **Legal entity name** (proprietorship / LLP / Pvt Ltd) — Admin > Settings
- [ ] **Registered business address** — Admin > Settings
- [ ] **FSSAI license number** — Admin > Settings
- [ ] **GSTIN** (if applicable) — Admin > Settings
- [ ] **Confirm support response-time promise** (default text: *"We aim to respond to enquiries within one business day."*) — Admin > Settings

## 2. Product Details (`Millet Mom Health Mix Powder`)
- [ ] **Official pack photography** (replace editorial visuals in `public/images/product-pouch.jpg` or update URLs in Admin > Product)
- [ ] **Pack sizes / weights** (e.g., 250g, 500g, 1kg) and approximate servings
- [ ] **Verified selling prices (INR)** and optional compare-at MRP, then tick **Pricing verified** in Admin > Product
- [ ] **Verified stock quantities** per pack variant
- [ ] **Verified ingredient list** (exact pack label text + allergen declaration) and tick **Ingredients Verified**
- [ ] **Lab-verified nutritional facts table** (per 100g / per serving) and tick **Nutrition Verified**
- [ ] **Exact preparation steps** (scoop measure, water/milk ratio, cooking time) and tick **Preparation Verified**
- [ ] **Shelf life & batch storage instructions**
- [ ] **Verified certifications** (only actual active certificates)

## 3. E-Commerce & Policies
- [ ] **Shipping flat fee & free-shipping threshold** (INR) — Admin > Settings
- [ ] **Estimated dispatch/delivery timeline text** — Admin > Settings
- [ ] **Return/refund window** confirmation in `/refund-policy`
- [ ] **Razorpay API keys** (`RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — test keys first, then live)

## 4. Content & Social Proof
- [ ] **Founder / Team introduction & authentic photograph** — Admin > Settings
- [ ] **Review/verify starter sample recipes** (`isSample` flag) in Admin > Recipes
- [ ] **Genuine consented customer reviews** (and customer photo consent) — Admin > Reviews
- [ ] **Verified retail store addresses, PIN codes, phone numbers & Google Maps links** — Admin > Stores
- [ ] **Approved Instagram post images & links** for `@milletmom_` — Admin > Settings

## 5. Production Infrastructure
- [ ] **Admin credentials** (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, 32+ char `ADMIN_SESSION_SECRET`)
- [ ] **Durable PostgreSQL database** (`DATABASE_URL` + run `db/schema.sql`) before live traffic on Vercel
- [ ] **GA4 Measurement ID** (`G-XXXXXXXXXX`) & optional **Meta Pixel ID**
- [ ] **Google Search Console verification token** (`NEXT_PUBLIC_GSC_VERIFICATION`) and submit `https://millet-mom.vercel.app/sitemap.xml`
