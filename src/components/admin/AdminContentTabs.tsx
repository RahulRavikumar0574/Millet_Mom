"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import { PlusIcon, TrashIcon } from "@/components/ui/Icons";
import type {
  ContactEnquiry,
  FaqItem,
  NewsletterSubscriber,
  OrderRecord,
  RecipeItem,
  RetailStore,
  ReviewItem,
} from "@/lib/types";
import { formatDate, formatInr } from "@/lib/format";

export function AdminOrdersTab({
  orders,
  onUpdate,
}: {
  orders: OrderRecord[];
  onUpdate: () => void;
}) {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const patchOrder = async (
    id: string,
    payload: { orderStatus?: string; paymentStatus?: string }
  ) => {
    setSavingId(id);
    setNotice(null);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    setSavingId(null);
    if (res.ok) {
      setNotice("Order updated.");
      onUpdate();
    }
  };

  return (
    <div className="space-y-4">
      {notice && <StatusNotice tone="success">{notice}</StatusNotice>}
      {orders.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-matte-50/70">
          No orders yet. Completed Razorpay checkouts and WhatsApp order requests will
          appear here.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-matte-100">
                    {order.orderNumber} · {order.customerName}
                  </p>
                  <p className="text-xs text-matte-50/70 mt-0.5">
                    {order.customerEmail} · {order.customerPhone} ·{" "}
                    {formatDate(order.createdAt)}
                  </p>
                  <p className="text-xs text-matte-50/70 mt-0.5">
                    {order.address.line1}, {order.address.city}, {order.address.state}{" "}
                    {order.address.pinCode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-xl font-semibold text-forest-700 tabular-nums">
                    {order.totalInr > 0 ? formatInr(order.totalInr) : "TBC"}
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-matte-50/60">
                    {order.paymentMethod.replace("_", " ")}
                  </p>
                </div>
              </div>

              <ul className="text-xs text-matte-50/85 bg-cream-100 rounded-xl p-3 space-y-1">
                {order.items.map((item, idx) => (
                  <li key={idx}>
                    {item.quantity}× {item.productName} ({item.variantLabel})
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-3 pt-1">
                <select
                  aria-label="Order status"
                  disabled={savingId === order.id}
                  value={order.orderStatus}
                  onChange={(e) => patchOrder(order.id, { orderStatus: e.target.value })}
                  className="input-field py-2 text-xs w-auto min-w-[160px]"
                >
                  {[
                    "awaiting_payment",
                    "confirmed",
                    "packed",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((s) => (
                    <option key={s} value={s}>
                      Order: {s.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Payment status"
                  disabled={savingId === order.id}
                  value={order.paymentStatus}
                  onChange={(e) => patchOrder(order.id, { paymentStatus: e.target.value })}
                  className="input-field py-2 text-xs w-auto min-w-[150px]"
                >
                  {["pending", "paid", "failed", "cancelled", "refunded"].map((s) => (
                    <option key={s} value={s}>
                      Payment: {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminRecipesTab({
  recipes,
  onUpdate,
}: {
  recipes: RecipeItem[];
  onUpdate: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<RecipeItem["category"]>("Breakfast");
  const [summary, setSummary] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [saving, setSaving] = useState(false);

  const addRecipe = async () => {
    if (!title.trim()) return;
    setSaving(true);
    const res = await fetch("/api/admin/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        summary,
        ingredients: ingredientsText.split("\n").map((s) => s.trim()).filter(Boolean),
        instructions: stepsText.split("\n").map((s) => s.trim()).filter(Boolean),
        isSample: false,
        isPublished: true,
        featured: true,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setSummary("");
      setIngredientsText("");
      setStepsText("");
      onUpdate();
    }
  };

  const toggleSample = async (recipe: RecipeItem) => {
    await fetch("/api/admin/recipes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: recipe.id, isSample: !recipe.isSample }),
    });
    onUpdate();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/recipes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 space-y-3">
        <h3 className="font-serif text-2xl">Add new recipe</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Recipe title"
            className="input-field"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as RecipeItem["category"])}
            className="input-field"
          >
            {["Warm Drinks", "Breakfast", "Snacks", "Family"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <input
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Short summary"
          className="input-field"
        />
        <textarea
          rows={3}
          value={ingredientsText}
          onChange={(e) => setIngredientsText(e.target.value)}
          placeholder="Ingredients (one per line)"
          className="input-field"
        />
        <textarea
          rows={3}
          value={stepsText}
          onChange={(e) => setStepsText(e.target.value)}
          placeholder="Instructions (one step per line)"
          className="input-field"
        />
        <Button size="sm" onClick={addRecipe} loading={saving}>
          <PlusIcon size={15} />
          Add Recipe
        </Button>
      </div>

      <div className="space-y-3">
        {recipes.map((r) => (
          <div key={r.id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm text-matte-100">{r.title}</p>
              <p className="text-xs text-matte-50/65">
                {r.category} · {r.isSample ? "Sample (needs verification)" : "Verified"} ·{" "}
                {r.isPublished ? "Published" : "Draft"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => toggleSample(r)}>
                {r.isSample ? "Mark Verified" : "Mark Sample"}
              </Button>
              <button
                type="button"
                onClick={() => remove(r.id)}
                aria-label={`Delete ${r.title}`}
                className="p-2 text-matte-50/60 hover:text-red-700"
              >
                <TrashIcon size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReviewsTab({
  reviews,
  onUpdate,
}: {
  reviews: ReviewItem[];
  onUpdate: () => void;
}) {
  const [customerName, setCustomerName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isVerified, setIsVerified] = useState(true);
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!customerName.trim() || !body.trim()) return;
    setSaving(true);
    await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        location,
        rating,
        title,
        body,
        isVerified,
        isPublished: true,
      }),
    });
    setSaving(false);
    setCustomerName("");
    setLocation("");
    setTitle("");
    setBody("");
    onUpdate();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 space-y-3">
        <h3 className="font-serif text-2xl">Add verified customer review</h3>
        <p className="text-xs text-matte-50/70">
          Add genuine reviews only with customer permission. Never fabricate names or ratings.
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer name" className="input-field" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City (optional)" className="input-field" />
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="input-field">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Stars</option>
            ))}
          </select>
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short headline" className="input-field" />
        <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Review text" className="input-field" />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} />
          Verified real customer feedback (approved for publication)
        </label>
        <Button size="sm" onClick={add} loading={saving}>
          <PlusIcon size={15} />
          Save Review
        </Button>
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-matte-50/70">No reviews added yet.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="card-surface p-4 flex justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{r.customerName} ({r.rating}★) — {r.title}</p>
                <p className="text-xs text-matte-50/75 mt-1">{r.body}</p>
              </div>
              <button type="button" onClick={() => remove(r.id)} className="p-2 text-matte-50/60 hover:text-red-700">
                <TrashIcon size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminStoresTab({
  stores,
  onUpdate,
}: {
  stores: RetailStore[];
  onUpdate: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    addressLine: "",
    city: "",
    state: "Tamil Nadu",
    pinCode: "",
    phone: "",
    googleMapsUrl: "",
    isVerified: true,
  });
  const [saving, setSaving] = useState(false);

  const add = async () => {
    if (!form.name || !form.addressLine || !form.city || !form.pinCode) return;
    setSaving(true);
    const res = await fetch("/api/admin/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setForm({ name: "", addressLine: "", city: "", state: "Tamil Nadu", pinCode: "", phone: "", googleMapsUrl: "", isVerified: true });
      onUpdate();
    }
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/stores?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    onUpdate();
  };

  return (
    <div className="space-y-6">
      <div className="card-surface p-5 space-y-3">
        <h3 className="font-serif text-2xl">Add verified retail store</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Store name *" className="input-field" />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" className="input-field" />
          <input value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} placeholder="Verified street address *" className="input-field sm:col-span-2" />
          <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City *" className="input-field" />
          <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="State *" className="input-field" />
          <input value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} placeholder="PIN Code *" className="input-field" />
          <input value={form.googleMapsUrl} onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })} placeholder="Google Maps link" className="input-field" />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={form.isVerified} onChange={(e) => setForm({ ...form, isVerified: e.target.checked })} />
          Verified active retail partner
        </label>
        <Button size="sm" onClick={add} loading={saving}>
          <PlusIcon size={15} />
          Add Store
        </Button>
      </div>

      {stores.length === 0 ? (
        <p className="text-sm text-matte-50/70">No retail stores added yet.</p>
      ) : (
        <div className="space-y-3">
          {stores.map((s) => (
            <div key={s.id} className="card-surface p-4 flex justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{s.name} — {s.city}, {s.pinCode}</p>
                <p className="text-xs text-matte-50/70">{s.addressLine}, {s.state}</p>
              </div>
              <button type="button" onClick={() => remove(s.id)} className="p-2 text-matte-50/60 hover:text-red-700">
                <TrashIcon size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminFaqsTab({
  faqs,
  onUpdate,
}: {
  faqs: FaqItem[];
  onUpdate: () => void;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState<FaqItem["category"]>("Product");

  const add = async () => {
    if (!question.trim() || !answer.trim()) return;
    await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer, category }),
    });
    setQuestion("");
    setAnswer("");
    onUpdate();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/faqs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    onUpdate();
  };

  return (
    <div className="space-y-5">
      <div className="card-surface p-5 space-y-3">
        <h3 className="font-serif text-2xl">Add FAQ</h3>
        <select value={category} onChange={(e) => setCategory(e.target.value as FaqItem["category"])} className="input-field max-w-xs">
          {["Product", "Preparation", "Ordering", "Shipping & Returns", "Support"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Question" className="input-field" />
        <textarea rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Verified answer" className="input-field" />
        <Button size="sm" onClick={add}>Add FAQ</Button>
      </div>
      <div className="space-y-2.5">
        {faqs.map((f) => (
          <div key={f.id} className="card-surface p-4 flex justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-olive-600">{f.category}</p>
              <p className="font-medium text-sm">{f.question}</p>
              <p className="text-xs text-matte-50/75 mt-1">{f.answer}</p>
            </div>
            <button type="button" onClick={() => remove(f.id)} className="p-2 text-matte-50/60 hover:text-red-700 shrink-0">
              <TrashIcon size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminEnquiriesTab({
  enquiries,
  subscribers,
  onUpdate,
}: {
  enquiries: ContactEnquiry[];
  subscribers: NewsletterSubscriber[];
  onUpdate: () => void;
}) {
  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    onUpdate();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="font-serif text-2xl">Contact enquiries ({enquiries.length})</h3>
        {enquiries.length === 0 ? (
          <p className="text-sm text-matte-50/70">No enquiries received yet.</p>
        ) : (
          enquiries.map((e) => (
            <div key={e.id} className="card-surface p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-sm">{e.name} · {e.category}</p>
                  <p className="text-xs text-matte-50/65">{e.email} {e.phone ? `· ${e.phone}` : ""} · {formatDate(e.createdAt)}</p>
                </div>
                <select
                  value={e.status}
                  onChange={(ev) => updateStatus(e.id, ev.target.value)}
                  className="input-field py-1.5 text-xs w-auto"
                >
                  {["new", "in_progress", "resolved", "archived"].map((st) => (
                    <option key={st} value={st}>{st.replace("_", " ")}</option>
                  ))}
                </select>
              </div>
              <p className="text-sm text-matte-50/85">{e.message}</p>
            </div>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-serif text-2xl">Newsletter subscribers ({subscribers.length})</h3>
        {subscribers.length === 0 ? (
          <p className="text-sm text-matte-50/70">No subscribers yet.</p>
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-sand-200 text-xs uppercase text-matte-50/65">
                  <th className="p-3">Email</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/70">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3">{s.email}</td>
                    <td className="p-3 text-xs text-matte-50/70">{s.source}</td>
                    <td className="p-3 text-xs text-matte-50/70">{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
