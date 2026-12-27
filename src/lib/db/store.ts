import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createInitialSeed } from "@/lib/db/seed";
import { hashPassword } from "@/lib/security";
import type {
  AdminUser,
  DatabaseSchema,
  OrderRecord,
  PublicSiteData,
} from "@/lib/types";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DB_PATH = path.join(LOCAL_DATA_DIR, "millet-mom-store.json");
const SERVERLESS_DB_PATH = path.join("/tmp", "millet-mom-store.json");

let writeQueue: Promise<unknown> = Promise.resolve();
let resolvedDbPath: string | null = null;
let ephemeralWarning = false;

function resolveDbPath(): string {
  if (resolvedDbPath) return resolvedDbPath;
  try {
    fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    const probe = path.join(LOCAL_DATA_DIR, ".write-probe");
    fs.writeFileSync(probe, "ok", "utf8");
    fs.unlinkSync(probe);
    resolvedDbPath = LOCAL_DB_PATH;
  } catch {
    // Read-only filesystem (e.g. Vercel serverless runtime)
    resolvedDbPath = SERVERLESS_DB_PATH;
    ephemeralWarning = true;
  }
  return resolvedDbPath;
}

export function getStorageStatus(): {
  mode: "file" | "serverless-tmp";
  databaseUrlConfigured: boolean;
  isEphemeralWarning: boolean;
  path: string;
} {
  const filePath = resolveDbPath();
  return {
    mode: ephemeralWarning ? "serverless-tmp" : "file",
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
    isEphemeralWarning: ephemeralWarning && !process.env.DATABASE_URL,
    path: filePath,
  };
}

export function getRazorpayConfig(): {
  configured: boolean;
  keyId: string;
  keySecret: string;
  mode: "test" | "live" | "unconfigured";
} {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!keyId || !keySecret) {
    return { configured: false, keyId: "", keySecret: "", mode: "unconfigured" };
  }
  const mode = keyId.startsWith("rzp_live_") ? "live" : "test";
  return { configured: true, keyId, keySecret, mode };
}

function ensureAdminFromEnv(db: DatabaseSchema): boolean {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!adminEmail || !adminPassword) return false;

  const existing = db.adminUsers.find((u) => u.email.toLowerCase() === adminEmail);
  if (existing) return false;

  const admin: AdminUser = {
    id: crypto.randomUUID(),
    email: adminEmail,
    name: process.env.ADMIN_NAME || "Millet Mom Admin",
    role: "super_admin",
    passwordHash: hashPassword(adminPassword),
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  db.adminUsers.push(admin);
  return true;
}

function readDbSync(): DatabaseSchema {
  const dbPath = resolveDbPath();
  let db: DatabaseSchema;

  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      const seed = createInitialSeed();
      db = {
        ...seed,
        ...parsed,
        settings: { ...seed.settings, ...(parsed.settings || {}) },
        product: { ...seed.product, ...(parsed.product || {}) },
        recipes: Array.isArray(parsed.recipes) ? parsed.recipes : seed.recipes,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : seed.reviews,
        stores: Array.isArray(parsed.stores) ? parsed.stores : seed.stores,
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : seed.faqs,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
        adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : [],
      };
    } catch {
      db = createInitialSeed();
    }
  } else {
    db = createInitialSeed();
    writeDbSync(db);
  }

  // Always check if env-supplied admin needs bootstrapping
  if (ensureAdminFromEnv(db)) {
    writeDbSync(db);
  }

  return db;
}

function writeDbSync(db: DatabaseSchema): void {
  const dbPath = resolveDbPath();
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${dbPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, dbPath);
}

export async function readDb(): Promise<DatabaseSchema> {
  return readDbSync();
}

export async function mutateDb<T>(
  mutator: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  const run = async (): Promise<T> => {
    const db = readDbSync();
    const result = await mutator(db);
    writeDbSync(db);
    return result;
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => {});
  return next;
}

/** Public-safe projection: never returns adminUsers, orders, enquiries, or subscribers. */
export async function getPublicSiteData(): Promise<PublicSiteData> {
  const db = await readDb();
  const razorpay = getRazorpayConfig();

  // Merge env defaults only if admin hasn't populated the field yet
  const settings = {
    ...db.settings,
    whatsappNumber:
      db.settings.whatsappNumber ||
      (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
    businessEmail:
      db.settings.businessEmail || (process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "").trim(),
    supportPhone:
      db.settings.supportPhone || (process.env.NEXT_PUBLIC_SUPPORT_PHONE || "").trim(),
    gaMeasurementId:
      db.settings.gaMeasurementId || (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "").trim(),
    metaPixelId:
      db.settings.metaPixelId || (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim(),
  };

  return {
    settings,
    product: db.product,
    recipes: db.recipes.filter((r) => r.isPublished),
    reviews: db.reviews.filter((r) => r.isPublished && r.isVerified),
    stores: db.stores.filter((s) => s.isActive && s.isVerified),
    faqs: db.faqs
      .filter((f) => f.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    razorpayConfigured: razorpay.configured,
    razorpayMode: razorpay.mode,
  };
}

export function calculateShipping(
  subtotalInr: number,
  shippingFlatFeeInr: number,
  freeShippingAboveInr: number | null
): number {
  if (subtotalInr <= 0) return 0;
  if (freeShippingAboveInr !== null && subtotalInr >= freeShippingAboveInr) return 0;
  return Math.max(0, Math.round(shippingFlatFeeInr));
}

export function computeOrderSummaryStats(orders: OrderRecord[]) {
  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const revenueInr = paidOrders.reduce((sum, o) => sum + o.totalInr, 0);
  const pendingOrders = orders.filter(
    (o) =>
      o.orderStatus === "awaiting_payment" ||
      o.orderStatus === "confirmed" ||
      o.orderStatus === "packed" ||
      o.orderStatus === "shipped"
  ).length;
  const completedOrders = orders.filter((o) => o.orderStatus === "delivered").length;

  const variantTotals = new Map<
    string,
    { label: string; quantity: number; revenue: number }
  >();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const key = `${item.productName} — ${item.variantLabel}`;
      const existing = variantTotals.get(key) || {
        label: key,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.lineTotalInr;
      variantTotals.set(key, existing);
    }
  }

  return {
    totalOrders,
    revenueInr,
    pendingOrders,
    completedOrders,
    bestSellers: Array.from(variantTotals.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5),
    recentOrders: [...orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 10),
  };
}
