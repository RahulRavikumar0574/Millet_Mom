"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import {
  LockIcon,
  LogOutIcon,
  SpinnerIcon,
} from "@/components/ui/Icons";
import {
  AdminEnquiriesTab,
  AdminFaqsTab,
  AdminOrdersTab,
  AdminRecipesTab,
  AdminReviewsTab,
  AdminStoresTab,
} from "@/components/admin/AdminContentTabs";
import type {
  ContactEnquiry,
  FaqItem,
  NewsletterSubscriber,
  OrderRecord,
  ProductData,
  RecipeItem,
  RetailStore,
  ReviewItem,
  SiteSettings,
} from "@/lib/types";
import { formatInr } from "@/lib/format";

type TabId =
  | "overview"
  | "product"
  | "orders"
  | "recipes"
  | "reviews"
  | "stores"
  | "faqs"
  | "enquiries"
  | "settings";

interface DashboardSummary {
  totalOrders: number;
  revenueInr: number;
  pendingOrders: number;
  completedOrders: number;
  enquiryCount: number;
  newEnquiryCount: number;
  subscriberCount: number;
  razorpayMode: string;
  razorpayConfigured: boolean;
  storage: { mode: string; databaseUrlConfigured: boolean; isEphemeralWarning: boolean };
  missingBusinessInfo: string[];
  recentOrders: OrderRecord[];
  bestSellers: Array<{ label: string; quantity: number; revenue: number }>;
}

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [hasAdminConfigured, setHasAdminConfigured] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stores, setStores] = useState<RetailStore[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [saveMessage, setSaveMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    const [d, p, s, o, r, rv, st, f, e, sb] = await Promise.all([
      fetch("/api/admin/dashboard").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/product").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/settings").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/orders").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/recipes").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/reviews").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/stores").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/faqs").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/enquiries").then((res) => (res.ok ? res.json() : null)),
      fetch("/api/admin/subscribers").then((res) => (res.ok ? res.json() : null)),
    ]);
    if (d) setDashboard(d);
    if (p?.product) setProduct(p.product);
    if (s?.settings) setSettings(s.settings);
    if (o?.orders) setOrders(o.orders);
    if (r?.recipes) setRecipes(r.recipes);
    if (rv?.reviews) setReviews(rv.reviews);
    if (st?.stores) setStores(st.stores);
    if (f?.faqs) setFaqs(f.faqs);
    if (e?.enquiries) setEnquiries(e.enquiries);
    if (sb?.subscribers) setSubscribers(sb.subscribers);
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((res) => res.json())
      .then((data: { authenticated?: boolean; hasAdminConfigured?: boolean }) => {
        setAuthenticated(Boolean(data.authenticated));
        setHasAdminConfigured(Boolean(data.hasAdminConfigured));
        if (data.authenticated) loadAll();
      })
      .finally(() => setAuthChecked(true));
  }, [loadAll]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
        return;
      }
      setAuthenticated(true);
      await loadAll();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setDashboard(null);
  };

  const saveProduct = async () => {
    if (!product) return;
    setSaving(true);
    setSaveMessage(null);
    const res = await fetch("/api/admin/product", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMessage({ tone: "success", text: "Product details saved." });
      loadAll();
    } else {
      setSaveMessage({ tone: "error", text: "Could not save product changes." });
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    setSaveMessage(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      setSaveMessage({ tone: "success", text: "Site settings saved." });
      loadAll();
    } else {
      setSaveMessage({ tone: "error", text: "Could not save settings." });
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <SpinnerIcon size={28} />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5">
        <div className="w-full max-w-md card-surface p-7 sm:p-9 space-y-6">
          <div className="flex flex-col items-center text-center gap-3">
            <BrandLogo />
            <h1 className="font-serif text-3xl text-matte-100 mt-1">Admin Sign In</h1>
            <p className="text-xs text-matte-50/70">
              Restricted area for authorised Millet Mom administrators only.
            </p>
          </div>

          {!hasAdminConfigured && (
            <StatusNotice tone="warning" title="Admin account not yet configured">
              Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>, and{" "}
              <code>ADMIN_SESSION_SECRET</code> in your environment variables, then
              restart the server to bootstrap the admin account securely.
            </StatusNotice>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adm-email" className="label-field">Email</label>
              <input
                id="adm-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="input-field"
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="adm-password" className="label-field">Password</label>
              <input
                id="adm-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="input-field"
                autoComplete="current-password"
              />
            </div>
            {loginError && <StatusNotice tone="error">{loginError}</StatusNotice>}
            <Button type="submit" fullWidth size="lg" loading={loginLoading}>
              <LockIcon size={16} />
              Sign In
            </Button>
          </form>

          <p className="text-xs text-center text-matte-50/60">
            <Link href="/" className="underline hover:text-forest-600">
              ← Back to storefront
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "product", label: "Product" },
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "recipes", label: "Recipes" },
    { id: "reviews", label: "Reviews" },
    { id: "stores", label: "Stores" },
    { id: "faqs", label: "FAQs" },
    { id: "enquiries", label: `Enquiries (${enquiries.length})` },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-cream-50 border-b border-sand-200 px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo size="sm" />
          <span className="hidden sm:inline text-xs font-medium uppercase tracking-widest text-olive-600 border-l border-sand-300 pl-3">
            Admin
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs font-medium text-forest-600 hover:underline">
            View Storefront
          </Link>
          <Button size="sm" variant="outline" onClick={handleLogout}>
            <LogOutIcon size={15} />
            Sign Out
          </Button>
        </div>
      </header>

      <div className="container-brand py-6 sm:py-8 flex-1 space-y-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setSaveMessage(null);
              }}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "bg-forest-500 text-cream-50"
                  : "bg-cream-50 border border-sand-300 text-matte-100 hover:border-forest-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {saveMessage && <StatusNotice tone={saveMessage.tone}>{saveMessage.text}</StatusNotice>}

        {activeTab === "overview" && dashboard && (
          <div className="space-y-6">
            {dashboard.storage.isEphemeralWarning && (
              <StatusNotice tone="warning" title="Ephemeral storage active">
                This environment uses temporary filesystem storage. Connect PostgreSQL
                (<code>DATABASE_URL</code> + <code>db/schema.sql</code>) for durable
                production persistence on Vercel.
              </StatusNotice>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Orders", value: String(dashboard.totalOrders) },
                { label: "Paid Revenue", value: formatInr(dashboard.revenueInr) },
                { label: "Pending Orders", value: String(dashboard.pendingOrders) },
                { label: "Completed Orders", value: String(dashboard.completedOrders) },
              ].map((stat) => (
                <div key={stat.label} className="card-surface p-5">
                  <p className="text-xs uppercase tracking-wider text-matte-50/60">
                    {stat.label}
                  </p>
                  <p className="font-serif text-3xl font-semibold text-forest-700 mt-2 tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="card-surface p-6 space-y-3">
                <h2 className="font-serif text-2xl">Launch checklist</h2>
                {dashboard.missingBusinessInfo.length === 0 ? (
                  <p className="text-sm text-emerald-700">
                    All key business details are configured!
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm text-matte-50/85">
                    {dashboard.missingBusinessInfo.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-millet-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="card-surface p-6 space-y-3 text-sm">
                <h2 className="font-serif text-2xl">System status</h2>
                <p>Razorpay mode: <strong className="capitalize">{dashboard.razorpayMode}</strong></p>
                <p>Storage mode: <strong>{dashboard.storage.mode}</strong></p>
                <p>New enquiries: <strong>{dashboard.newEnquiryCount}</strong> / {dashboard.enquiryCount}</p>
                <p>Newsletter subscribers: <strong>{dashboard.subscriberCount}</strong></p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "product" && product && (
          <div className="card-surface p-6 space-y-6">
            <h2 className="font-serif text-3xl">Product Management</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Product Name</label>
                <input value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Subtitle</label>
                <input value={product.subtitle} onChange={(e) => setProduct({ ...product, subtitle: e.target.value })} className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Short Description</label>
                <textarea rows={2} value={product.shortDescription} onChange={(e) => setProduct({ ...product, shortDescription: e.target.value })} className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Full Description</label>
                <textarea rows={3} value={product.fullDescription} onChange={(e) => setProduct({ ...product, fullDescription: e.target.value })} className="input-field" />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-sand-200">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-2xl">Pack Sizes, Pricing & Stock</h3>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={product.isPriceVerified}
                    onChange={(e) =>
                      setProduct({ ...product, isPriceVerified: e.target.checked })
                    }
                  />
                  Pricing verified (enables live totals & Razorpay)
                </label>
              </div>
              {product.variants.map((v, idx) => (
                <div key={v.id} className="grid sm:grid-cols-5 gap-3 rounded-xl bg-cream-100 p-4 border border-sand-200">
                  <input
                    value={v.label}
                    onChange={(e) => {
                      const next = [...product.variants];
                      next[idx] = { ...v, label: e.target.value };
                      setProduct({ ...product, variants: next });
                    }}
                    placeholder="Pack label (e.g. 500g Pouch)"
                    className="input-field sm:col-span-2"
                  />
                  <input
                    type="number"
                    value={v.priceInr ?? ""}
                    onChange={(e) => {
                      const next = [...product.variants];
                      next[idx] = {
                        ...v,
                        priceInr: e.target.value === "" ? null : Number(e.target.value),
                      };
                      setProduct({ ...product, variants: next });
                    }}
                    placeholder="Price INR"
                    className="input-field"
                  />
                  <input
                    type="number"
                    value={v.stockQty}
                    onChange={(e) => {
                      const next = [...product.variants];
                      next[idx] = { ...v, stockQty: Number(e.target.value) || 0 };
                      setProduct({ ...product, variants: next });
                    }}
                    placeholder="Stock qty"
                    className="input-field"
                  />
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={v.isAvailable}
                      onChange={(e) => {
                        const next = [...product.variants];
                        next[idx] = { ...v, isAvailable: e.target.checked };
                        setProduct({ ...product, variants: next });
                      }}
                    />
                    In stock
                  </label>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-sand-200">
              <div className="flex flex-wrap gap-5 text-xs font-medium">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={product.isAvailable}
                    onChange={(e) => setProduct({ ...product, isAvailable: e.target.checked })}
                  />
                  Product Available
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={product.ingredientsVerified}
                    onChange={(e) =>
                      setProduct({ ...product, ingredientsVerified: e.target.checked })
                    }
                  />
                  Ingredients Verified
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={product.nutritionVerified}
                    onChange={(e) =>
                      setProduct({ ...product, nutritionVerified: e.target.checked })
                    }
                  />
                  Nutrition Verified
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={product.preparationVerified}
                    onChange={(e) =>
                      setProduct({ ...product, preparationVerified: e.target.checked })
                    }
                  />
                  Preparation Verified
                </label>
              </div>
              <div>
                <label className="label-field">Storage Instructions</label>
                <textarea
                  rows={2}
                  value={product.storageInstructions}
                  onChange={(e) => setProduct({ ...product, storageInstructions: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Shelf Life</label>
                <input
                  value={product.shelfLife}
                  onChange={(e) => setProduct({ ...product, shelfLife: e.target.value })}
                  placeholder="e.g. 9 months from manufacture"
                  className="input-field max-w-sm"
                />
              </div>
            </div>

            <Button size="lg" onClick={saveProduct} loading={saving}>
              Save Product Changes
            </Button>
          </div>
        )}

        {activeTab === "orders" && <AdminOrdersTab orders={orders} onUpdate={loadAll} />}
        {activeTab === "recipes" && <AdminRecipesTab recipes={recipes} onUpdate={loadAll} />}
        {activeTab === "reviews" && <AdminReviewsTab reviews={reviews} onUpdate={loadAll} />}
        {activeTab === "stores" && <AdminStoresTab stores={stores} onUpdate={loadAll} />}
        {activeTab === "faqs" && <AdminFaqsTab faqs={faqs} onUpdate={loadAll} />}
        {activeTab === "enquiries" && (
          <AdminEnquiriesTab
            enquiries={enquiries}
            subscribers={subscribers}
            onUpdate={loadAll}
          />
        )}

        {activeTab === "settings" && settings && (
          <div className="card-surface p-6 space-y-6">
            <h2 className="font-serif text-3xl">Site Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label-field">Announcement Bar Text</label>
                <input
                  value={settings.announcementText}
                  onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">WhatsApp Number (digits with country code)</label>
                <input
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  placeholder="91XXXXXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Business Email</label>
                <input
                  value={settings.businessEmail}
                  onChange={(e) => setSettings({ ...settings, businessEmail: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Support Phone</label>
                <input
                  value={settings.supportPhone}
                  onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Instagram Handle</label>
                <input
                  value={settings.instagramHandle}
                  onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Support Response-Time Promise</label>
                <input
                  value={settings.responseTimePromise}
                  onChange={(e) => setSettings({ ...settings, responseTimePromise: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Flat Shipping Fee (INR)</label>
                <input
                  type="number"
                  value={settings.shippingFlatFeeInr}
                  onChange={(e) => setSettings({ ...settings, shippingFlatFeeInr: Number(e.target.value) || 0 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Free Shipping Above (INR, optional)</label>
                <input
                  type="number"
                  value={settings.freeShippingAboveInr ?? ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeShippingAboveInr: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Legal Entity Name</label>
                <input
                  value={settings.legalEntityName}
                  onChange={(e) => setSettings({ ...settings, legalEntityName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">FSSAI License Number</label>
                <input
                  value={settings.fssaiLicenseNumber}
                  onChange={(e) => setSettings({ ...settings, fssaiLicenseNumber: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Founder Name</label>
                <input
                  value={settings.founderName}
                  onChange={(e) => setSettings({ ...settings, founderName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Founder Photo URL</label>
                <input
                  value={settings.founderPhotoUrl}
                  onChange={(e) => setSettings({ ...settings, founderPhotoUrl: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Founder Story</label>
                <textarea
                  rows={3}
                  value={settings.founderStory}
                  onChange={(e) => setSettings({ ...settings, founderStory: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">GA4 Measurement ID</label>
                <input
                  value={settings.gaMeasurementId}
                  onChange={(e) => setSettings({ ...settings, gaMeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Meta Pixel ID</label>
                <input
                  value={settings.metaPixelId}
                  onChange={(e) => setSettings({ ...settings, metaPixelId: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <Button size="lg" onClick={saveSettings} loading={saving}>
              Save Settings
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
