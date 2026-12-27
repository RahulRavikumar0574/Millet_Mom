-- ============================================================
-- Millet Mom — Production PostgreSQL Schema
-- Covers all 15+ core e-commerce, content, and admin entities.
-- Run against PostgreSQL 14+ (Neon, Supabase, RDS, or self-hosted).
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Registered Customers / Users
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name       TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  phone           TEXT,
  password_hash   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Admin Users (Role-based authorisation)
CREATE TABLE IF NOT EXISTS admin_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL CHECK (role IN ('super_admin', 'editor', 'operations')) DEFAULT 'super_admin',
  password_hash   TEXT NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Products (Single-product brand focus: Millet Mom Health Mix Powder)
CREATE TABLE IF NOT EXISTS products (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   TEXT UNIQUE NOT NULL,
  name                   TEXT NOT NULL,
  subtitle               TEXT,
  short_description      TEXT NOT NULL,
  full_description       TEXT NOT NULL,
  category               TEXT NOT NULL DEFAULT 'Health Mix Powder',
  is_available           BOOLEAN NOT NULL DEFAULT true,
  is_price_verified      BOOLEAN NOT NULL DEFAULT false,
  ingredients_verified   BOOLEAN NOT NULL DEFAULT false,
  ingredients            JSONB NOT NULL DEFAULT '[]'::jsonb,
  nutrition_verified     BOOLEAN NOT NULL DEFAULT false,
  nutrition_serving_size TEXT,
  nutrition_facts        JSONB NOT NULL DEFAULT '[]'::jsonb,
  preparation_verified   BOOLEAN NOT NULL DEFAULT false,
  preparation_steps      JSONB NOT NULL DEFAULT '[]'::jsonb,
  serving_suggestions    JSONB NOT NULL DEFAULT '[]'::jsonb,
  storage_instructions   TEXT,
  shelf_life             TEXT,
  certifications         JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights             JSONB NOT NULL DEFAULT '[]'::jsonb,
  origin_info            TEXT,
  allergen_info          TEXT,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Product Images
CREATE TABLE IF NOT EXISTS product_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt         TEXT NOT NULL,
  caption     TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_primary  BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id, sort_order);

-- 5. Product Variants (Pack sizes)
CREATE TABLE IF NOT EXISTS product_variants (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id        UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku               TEXT UNIQUE NOT NULL,
  label             TEXT NOT NULL,
  weight_grams      INTEGER,
  servings_approx   INTEGER,
  price_inr         NUMERIC(10, 2),
  compare_at_inr    NUMERIC(10, 2),
  stock_qty         INTEGER NOT NULL DEFAULT 0,
  is_available      BOOLEAN NOT NULL DEFAULT true,
  is_default        BOOLEAN NOT NULL DEFAULT false,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id, sort_order);

-- 6. Customer Addresses
CREATE TABLE IF NOT EXISTS addresses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  full_name     TEXT NOT NULL,
  phone         TEXT NOT NULL,
  line1         TEXT NOT NULL,
  line2         TEXT,
  city          TEXT NOT NULL,
  state         TEXT NOT NULL,
  pin_code      TEXT NOT NULL,
  country       TEXT NOT NULL DEFAULT 'India',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Orders
CREATE TABLE IF NOT EXISTS orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number        TEXT UNIQUE NOT NULL,
  user_id             UUID REFERENCES users(id) ON DELETE SET NULL,
  customer_name       TEXT NOT NULL,
  customer_email      TEXT NOT NULL,
  customer_phone      TEXT NOT NULL,
  shipping_address    JSONB NOT NULL,
  currency            TEXT NOT NULL DEFAULT 'INR',
  subtotal_inr        NUMERIC(10, 2) NOT NULL DEFAULT 0,
  shipping_inr        NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_inr           NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_method      TEXT NOT NULL CHECK (payment_method IN ('razorpay', 'whatsapp_cod', 'unpaid_test')),
  payment_status      TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed', 'cancelled', 'refunded')) DEFAULT 'pending',
  order_status        TEXT NOT NULL CHECK (order_status IN ('awaiting_payment', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')) DEFAULT 'awaiting_payment',
  notes               TEXT,
  idempotency_key     TEXT UNIQUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status, payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(customer_email);

-- 8. Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES products(id),
  variant_id      UUID NOT NULL REFERENCES product_variants(id),
  product_name    TEXT NOT NULL,
  variant_label   TEXT NOT NULL,
  unit_price_inr  NUMERIC(10, 2) NOT NULL,
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  line_total_inr  NUMERIC(10, 2) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 9. Payments (Razorpay reconciliation & anti-duplicate protection)
CREATE TABLE IF NOT EXISTS payments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id              UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider              TEXT NOT NULL DEFAULT 'razorpay',
  provider_order_id     TEXT UNIQUE,
  provider_payment_id   TEXT UNIQUE,
  provider_signature    TEXT,
  amount_paise          INTEGER NOT NULL,
  currency              TEXT NOT NULL DEFAULT 'INR',
  status                TEXT NOT NULL CHECK (status IN ('created', 'authorized', 'captured', 'failed', 'cancelled', 'refunded')) DEFAULT 'created',
  signature_verified    BOOLEAN NOT NULL DEFAULT false,
  failure_reason        TEXT,
  raw_metadata          JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);

-- 10. Reviews (Verified customer reviews only)
CREATE TABLE IF NOT EXISTS reviews (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id       UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_name    TEXT NOT NULL,
  location         TEXT,
  rating           INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title            TEXT NOT NULL,
  body             TEXT NOT NULL,
  photo_url        TEXT,
  photo_consented  BOOLEAN NOT NULL DEFAULT false,
  is_verified      BOOLEAN NOT NULL DEFAULT false,
  is_published     BOOLEAN NOT NULL DEFAULT false,
  review_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reviews_published ON reviews(product_id, is_published, created_at DESC);

-- 11. Recipes
CREATE TABLE IF NOT EXISTS recipes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                TEXT UNIQUE NOT NULL,
  title               TEXT NOT NULL,
  category            TEXT NOT NULL,
  prep_time_minutes   INTEGER NOT NULL,
  cook_time_minutes   INTEGER NOT NULL DEFAULT 0,
  servings            INTEGER NOT NULL DEFAULT 1,
  difficulty          TEXT NOT NULL DEFAULT 'Easy',
  summary             TEXT NOT NULL,
  image_url           TEXT NOT NULL,
  image_alt           TEXT NOT NULL,
  ingredients         JSONB NOT NULL DEFAULT '[]'::jsonb,
  instructions        JSONB NOT NULL DEFAULT '[]'::jsonb,
  tips                TEXT,
  is_sample           BOOLEAN NOT NULL DEFAULT true,
  is_published        BOOLEAN NOT NULL DEFAULT true,
  featured            BOOLEAN NOT NULL DEFAULT false,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_recipes_category ON recipes(category, is_published);

-- 12. Retail Stores (Verified South India stockists only)
CREATE TABLE IF NOT EXISTS retail_stores (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  address_line     TEXT NOT NULL,
  area             TEXT,
  city             TEXT NOT NULL,
  state            TEXT NOT NULL,
  pin_code         TEXT NOT NULL,
  phone            TEXT,
  hours            TEXT,
  google_maps_url  TEXT,
  latitude         NUMERIC(9, 6),
  longitude        NUMERIC(9, 6),
  is_verified      BOOLEAN NOT NULL DEFAULT false,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_stores_city_pin ON retail_stores(city, pin_code, is_active);

-- 13. Contact Enquiries
CREATE TABLE IF NOT EXISTS contact_enquiries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  category    TEXT NOT NULL,
  message     TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('new', 'in_progress', 'resolved', 'archived')) DEFAULT 'new',
  admin_note  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON contact_enquiries(status, created_at DESC);

-- 14. Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  consent_given   BOOLEAN NOT NULL DEFAULT true,
  source          TEXT NOT NULL DEFAULT 'website',
  status          TEXT NOT NULL CHECK (status IN ('active', 'unsubscribed')) DEFAULT 'active',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. FAQs
CREATE TABLE IF NOT EXISTS faqs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category     TEXT NOT NULL,
  question     TEXT NOT NULL,
  answer       TEXT NOT NULL,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. Site Settings (Singleton row id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id                        INTEGER PRIMARY KEY CHECK (id = 1) DEFAULT 1,
  brand_name                TEXT NOT NULL DEFAULT 'Millet Mom',
  brand_positioning         TEXT NOT NULL DEFAULT 'Traditional goodness. Modern lifestyles.',
  announcement_enabled      BOOLEAN NOT NULL DEFAULT true,
  announcement_text         TEXT NOT NULL,
  announcement_link         TEXT,
  whatsapp_number           TEXT,
  business_email            TEXT,
  support_phone             TEXT,
  instagram_handle          TEXT NOT NULL DEFAULT '@milletmom_',
  instagram_url             TEXT NOT NULL DEFAULT 'https://www.instagram.com/milletmom_/',
  response_time_promise     TEXT NOT NULL,
  shipping_flat_fee_inr     NUMERIC(10, 2) NOT NULL DEFAULT 0,
  free_shipping_above_inr   NUMERIC(10, 2),
  shipping_estimate_text    TEXT NOT NULL,
  legal_entity_name         TEXT,
  registered_address        TEXT,
  fssai_license_number      TEXT,
  gstin                     TEXT,
  founder_name              TEXT,
  founder_role              TEXT,
  founder_story             TEXT,
  founder_photo_url         TEXT,
  ga_measurement_id         TEXT,
  meta_pixel_id             TEXT,
  hero_banner_title         TEXT,
  hero_banner_subtitle      TEXT,
  razorpay_mode             TEXT NOT NULL CHECK (razorpay_mode IN ('test', 'live', 'unconfigured')) DEFAULT 'unconfigured',
  instagram_posts           JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);
