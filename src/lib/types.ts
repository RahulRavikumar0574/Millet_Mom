export type AdminRole = "super_admin" | "editor" | "operations";

export type PaymentMethod = "razorpay" | "whatsapp_enquiry";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";
export type OrderStatus =
  | "awaiting_payment"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type EnquiryStatus = "new" | "in_progress" | "resolved" | "archived";

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  weightGrams: number | null;
  servingsApprox: number | null;
  /** Null until verified and set by the brand owner via Admin Dashboard */
  priceInr: number | null;
  compareAtInr: number | null;
  stockQty: number;
  isAvailable: boolean;
  isDefault: boolean;
  sortOrder: number;
}

export interface IngredientItem {
  id: string;
  name: string;
  detail: string;
  percentage?: string;
}

export interface NutritionRow {
  id: string;
  nutrient: string;
  per100g?: string;
  perServing?: string;
}

export interface ProductHighlight {
  id: string;
  title: string;
  description: string;
  iconKey: "grain" | "home" | "clock" | "heart" | "leaf" | "shield";
  isVerified: boolean;
}

export interface ProductData {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  isAvailable: boolean;
  isPriceVerified: boolean;
  ingredientsVerified: boolean;
  ingredients: IngredientItem[];
  nutritionVerified: boolean;
  nutritionServingSize: string;
  nutritionFacts: NutritionRow[];
  preparationVerified: boolean;
  preparationSteps: string[];
  servingSuggestions: string[];
  storageInstructions: string;
  shelfLife: string;
  allergenInfo: string;
  originInfo: string;
  certifications: string[];
  highlights: ProductHighlight[];
  images: ProductImage[];
  variants: ProductVariant[];
  updatedAt: string;
}

export interface RecipeItem {
  id: string;
  slug: string;
  title: string;
  category: "Warm Drinks" | "Breakfast" | "Snacks" | "Family";
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: "Easy" | "Moderate";
  summary: string;
  imageUrl: string;
  imageAlt: string;
  ingredients: string[];
  instructions: string[];
  tips: string;
  /** True for unverified starter recipes that the brand should review before launch */
  isSample: boolean;
  isPublished: boolean;
  featured: boolean;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  photoUrl?: string;
  photoConsented: boolean;
  isVerified: boolean;
  isPublished: boolean;
  reviewDate: string;
  createdAt: string;
}

export interface RetailStore {
  id: string;
  name: string;
  addressLine: string;
  area?: string;
  city: string;
  state: string;
  pinCode: string;
  phone?: string;
  hours?: string;
  googleMapsUrl?: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: "Product" | "Preparation" | "Ordering" | "Shipping & Returns" | "Support";
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
  postUrl: string;
  isApproved: boolean;
}

export interface CustomerAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  provider: "razorpay";
  providerOrderId: string;
  providerPaymentId?: string;
  amountPaise: number;
  currency: "INR";
  status: "created" | "captured" | "failed" | "cancelled" | "refunded";
  signatureVerified: boolean;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: CustomerAddress;
  items: OrderItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  currency: "INR";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  notes?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  category:
    | "Product Enquiry"
    | "Order Support"
    | "Retail & Wholesale"
    | "Feedback"
    | "Privacy Request"
    | "Other";
  message: string;
  status: EnquiryStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  consentGiven: boolean;
  source: string;
  status: "active" | "unsubscribed";
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  brandPositioning: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  /** Digits only with country code (e.g. 91XXXXXXXXXX), empty until supplied */
  whatsappNumber: string;
  businessEmail: string;
  supportPhone: string;
  instagramHandle: string;
  instagramUrl: string;
  responseTimePromise: string;
  shippingFlatFeeInr: number;
  freeShippingAboveInr: number | null;
  shippingEstimateText: string;
  legalEntityName: string;
  registeredAddress: string;
  fssaiLicenseNumber: string;
  gstin: string;
  founderName: string;
  founderRole: string;
  founderStory: string;
  founderPhotoUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  gaMeasurementId: string;
  metaPixelId: string;
  instagramPosts: InstagramPost[];
  updatedAt: string;
}

export interface PublicSiteData {
  settings: SiteSettings;
  product: ProductData;
  recipes: RecipeItem[];
  reviews: ReviewItem[];
  stores: RetailStore[];
  faqs: FaqItem[];
  razorpayConfigured: boolean;
  razorpayMode: "test" | "live" | "unconfigured";
}

export interface DatabaseSchema {
  version: number;
  settings: SiteSettings;
  product: ProductData;
  recipes: RecipeItem[];
  reviews: ReviewItem[];
  stores: RetailStore[];
  faqs: FaqItem[];
  orders: OrderRecord[];
  payments: PaymentRecord[];
  enquiries: ContactEnquiry[];
  subscribers: NewsletterSubscriber[];
  adminUsers: AdminUser[];
}
