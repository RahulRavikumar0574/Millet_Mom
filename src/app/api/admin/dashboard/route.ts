import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  computeOrderSummaryStats,
  getRazorpayConfig,
  getStorageStatus,
  readDb,
} from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const stats = computeOrderSummaryStats(db.orders);
  const razorpay = getRazorpayConfig();
  const storage = getStorageStatus();

  const missingBusinessInfo: string[] = [];
  if (!db.product.isPriceVerified) missingBusinessInfo.push("Verified product pricing");
  if (!db.product.ingredientsVerified || db.product.ingredients.length === 0)
    missingBusinessInfo.push("Verified ingredients list");
  if (!db.product.nutritionVerified || db.product.nutritionFacts.length === 0)
    missingBusinessInfo.push("Verified nutrition facts table");
  if (!db.settings.whatsappNumber) missingBusinessInfo.push("WhatsApp business number");
  if (!db.settings.businessEmail) missingBusinessInfo.push("Business email address");
  if (!db.settings.fssaiLicenseNumber) missingBusinessInfo.push("FSSAI license number");
  if (!razorpay.configured)
    missingBusinessInfo.push("Razorpay API credentials (test or live)");
  if (db.stores.filter((s) => s.isVerified).length === 0)
    missingBusinessInfo.push("Verified retail store locations");
  if (db.reviews.filter((r) => r.isVerified).length === 0)
    missingBusinessInfo.push("Approved genuine customer reviews");

  return NextResponse.json(
    {
      ...stats,
      enquiryCount: db.enquiries.length,
      newEnquiryCount: db.enquiries.filter((e) => e.status === "new").length,
      subscriberCount: db.subscribers.filter((s) => s.status === "active").length,
      recipeCount: db.recipes.length,
      storeCount: db.stores.length,
      reviewCount: db.reviews.length,
      razorpayMode: razorpay.mode,
      razorpayConfigured: razorpay.configured,
      storage,
      missingBusinessInfo,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
