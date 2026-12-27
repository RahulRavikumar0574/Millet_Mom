import type { DatabaseSchema } from "@/lib/types";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://millet-mom.vercel.app";

export function createInitialSeed(): DatabaseSchema {
  const now = new Date().toISOString();
  const whatsappEnv = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const emailEnv = (process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "").trim();

  return {
    version: 1,
    settings: {
      brandName: "Millet Mom",
      brandPositioning: "Traditional goodness. Modern lifestyles.",
      announcementEnabled: true,
      announcementText:
        "Thoughtfully crafted millet health mix powder · Order online or via WhatsApp",
      announcementLink: "/product",
      whatsappNumber: whatsappEnv,
      businessEmail: emailEnv,
      supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
      instagramHandle: "@milletmom_",
      instagramUrl: "https://www.instagram.com/milletmom_/",
      responseTimePromise:
        "We aim to respond to enquiries within one business day.",
      shippingFlatFeeInr: 0,
      freeShippingAboveInr: null,
      shippingEstimateText:
        "Shipping timeline and charges will be confirmed at checkout or via WhatsApp.",
      legalEntityName: "",
      registeredAddress: "",
      fssaiLicenseNumber: "",
      gstin: "",
      founderName: "",
      founderRole: "Founder, Millet Mom",
      founderStory: "",
      founderPhotoUrl: "",
      heroHeadline: "Traditional Goodness. Made for Everyday Life.",
      heroSubheadline:
        "Bringing wholesome, time-honoured millet nutrition into busy modern routines — simple to prepare, made for families, and rooted in South Indian food traditions.",
      gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
      metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
      instagramPosts: [],
      updatedAt: now,
    },
    product: {
      id: "prod-millet-mom-health-mix",
      slug: "millet-mom-health-mix-powder",
      name: "Millet Mom Health Mix Powder",
      subtitle: "Traditional Nutrition for Everyday Lifestyles",
      shortDescription:
        "A wholesome, easy-to-prepare millet health mix powder designed to make traditional nutrition effortless for modern everyday routines.",
      fullDescription:
        "Millet Mom Health Mix Powder brings the warmth of traditional South Indian food habits into today's busy schedules. Crafted for families, working professionals, students, and senior citizens, it fits naturally into mornings, evening breaks, and everyday kitchen recipes. Verified ingredient breakdowns, nutritional values, pack sizes, and pricing are managed directly by the Millet Mom team from the product label.",
      category: "Health Mix Powder",
      isAvailable: true,
      isPriceVerified: false,
      ingredientsVerified: false,
      ingredients: [],
      nutritionVerified: false,
      nutritionServingSize: "",
      nutritionFacts: [],
      preparationVerified: false,
      preparationSteps: [
        "Confirm exact scoop ratio and cooking time from the Millet Mom product pack label before preparing.",
        "Whisk the recommended measure of health mix powder into room-temperature water or milk until smooth.",
        "Warm gently while stirring continuously until it reaches your preferred consistency, then serve warm.",
      ],
      servingSuggestions: [
        "Enjoy as a comforting warm morning drink or porridge.",
        "Pair with seasonal fruit or your preferred natural sweetener if desired.",
        "Use as a base in homemade laddoos or breakfast pancakes.",
      ],
      storageInstructions:
        "Transfer to or reseal in an airtight container and store in a cool, dry place away from moisture and direct sunlight. Always check the product pouch for batch-specific storage instructions and best-before date.",
      shelfLife: "",
      allergenInfo:
        "Please inspect the physical product pouch label for verified allergen declarations before consumption.",
      originInfo: "Made in India · South Indian heritage focus",
      certifications: [],
      highlights: [
        {
          id: "h1",
          title: "Rooted in Tradition",
          description:
            "Inspired by classic South Indian millet health mixes prepared for everyday family nourishment.",
          iconKey: "home",
          isVerified: true,
        },
        {
          id: "h2",
          title: "Made for Busy Days",
          description:
            "A practical way for working professionals, parents, and students to keep traditional foods in their daily routine.",
          iconKey: "clock",
          isVerified: true,
        },
        {
          id: "h3",
          title: "Versatile in the Kitchen",
          description:
            "Prepare as a warm drink, comforting porridge, or mix into simple homemade snacks and breakfast recipes.",
          iconKey: "grain",
          isVerified: true,
        },
        {
          id: "h4",
          title: "For Every Generation",
          description:
            "Designed as a family-friendly pantry staple that fits effortlessly alongside everyday Indian meals.",
          iconKey: "heart",
          isVerified: true,
        },
      ],
      images: [
        {
          id: "img-pouch",
          url: "/images/product-pouch.jpg",
          alt: "Minimalist matte pouch representing Millet Mom Health Mix Powder",
          caption: "Editorial visual — replace with official pack photography via Admin",
          sortOrder: 0,
          isPrimary: true,
        },
        {
          id: "img-bowl",
          url: "/images/hero-millet-bowl.jpg",
          alt: "Warm prepared bowl of millet health mix porridge on linen",
          caption: "Serving inspiration",
          sortOrder: 1,
          isPrimary: false,
        },
        {
          id: "img-texture",
          url: "/images/product-texture.jpg",
          alt: "Finely ground millet health mix powder on a wooden scoop",
          caption: "Serving and texture inspiration",
          sortOrder: 2,
          isPrimary: false,
        },
        {
          id: "img-grains",
          url: "/images/story-millets.jpg",
          alt: "Traditional brass bowls filled with raw millet grains",
          caption: "Heritage millet inspiration",
          sortOrder: 3,
          isPrimary: false,
        },
      ],
      variants: [
        {
          id: "var-standard",
          sku: "MM-HMP-STD",
          label: "Standard Pack (weight to be updated)",
          weightGrams: null,
          servingsApprox: null,
          priceInr: null,
          compareAtInr: null,
          stockQty: 100,
          isAvailable: true,
          isDefault: true,
          sortOrder: 0,
        },
      ],
      updatedAt: now,
    },
    recipes: [
      {
        id: "rec-warm-malt",
        slug: "classic-warm-millet-malt",
        title: "Classic Warm Millet Malt",
        category: "Warm Drinks",
        prepTimeMinutes: 3,
        cookTimeMinutes: 5,
        servings: 1,
        difficulty: "Easy",
        summary:
          "A comforting everyday warm drink prepared by whisking Millet Mom health mix powder with milk or water until smooth and creamy.",
        imageUrl: "/images/recipe-warm-drink.jpg",
        imageAlt: "Warm millet health mix malt served in a ceramic mug",
        ingredients: [
          "Millet Mom Health Mix Powder (use pack-label recommended measure)",
          "1 cup milk or water (adjust to taste)",
          "Optional: sweetener of choice, if desired",
          "Optional: a pinch of cardamom powder",
        ],
        instructions: [
          "Add the health mix powder to a small saucepan with a splash of room-temperature water or milk and whisk until completely lump-free.",
          "Pour in the remaining liquid and place over medium-low heat.",
          "Stir continuously for 4–5 minutes until gently thickened and thoroughly cooked.",
          "Remove from heat, add optional flavourings if desired, and serve warm.",
        ],
        tips: "Stirring continuously on low heat helps achieve a silky, smooth texture without sticking.",
        isSample: true,
        isPublished: true,
        featured: true,
        updatedAt: now,
      },
      {
        id: "rec-energy-laddoos",
        slug: "homemade-millet-mix-laddoos",
        title: "Homemade Millet Mix Laddoos",
        category: "Snacks",
        prepTimeMinutes: 10,
        cookTimeMinutes: 5,
        servings: 6,
        difficulty: "Easy",
        summary:
          "Simple bite-sized laddoos made using health mix powder for lunchboxes, evening tea time, or travel snacks.",
        imageUrl: "/images/recipe-laddu.jpg",
        imageAlt: "Homemade millet energy laddoos on a stoneware plate",
        ingredients: [
          "1 cup Millet Mom Health Mix Powder",
          "Warm melted ghee (as needed for binding)",
          "Preferred natural sweetener to taste (e.g. powdered jaggery or dates)",
          "Optional: pinch of cardamom",
        ],
        instructions: [
          "Lightly warm the health mix powder in a dry pan over low heat for 2–3 minutes until aromatic.",
          "Take off heat and mix in your preferred sweetener and optional cardamom.",
          "Add warm melted ghee a spoonful at a time until the mixture holds together when pressed.",
          "Shape gently into small round laddoos while still slightly warm and store airtight once cooled.",
        ],
        tips: "Add ghee gradually so the laddoos hold their shape neatly without becoming crumbly or oily.",
        isSample: true,
        isPublished: true,
        featured: true,
        updatedAt: now,
      },
      {
        id: "rec-breakfast-pancakes",
        slug: "soft-millet-breakfast-pancakes",
        title: "Soft Millet Breakfast Pancakes",
        category: "Breakfast",
        prepTimeMinutes: 8,
        cookTimeMinutes: 10,
        servings: 2,
        difficulty: "Easy",
        summary:
          "Wholesome, lightly crisp skillet pancakes that bring millet health mix powder into weekend family breakfasts.",
        imageUrl: "/images/recipe-pancake.jpg",
        imageAlt: "Stack of golden-brown millet pancakes on a handmade plate",
        ingredients: [
          "Millet Mom Health Mix Powder (half the batter base)",
          "Whole wheat or oat flour (other half, for soft structure)",
          "Milk or water to form a smooth pourable batter",
          "Optional: ripe mashed banana for natural sweetness",
          "A little ghee or oil for cooking",
        ],
        instructions: [
          "Combine the health mix powder and companion flour in a mixing bowl.",
          "Gradually whisk in milk or water (and optional mashed banana) until a smooth, thick batter forms.",
          "Rest the batter for 5 minutes so the grains hydrate evenly.",
          "Pour small ladles onto a lightly greased warm skillet and cook gently on both sides until golden.",
        ],
        tips: "Keep the flame medium-low so the pancakes cook through evenly with a soft centre.",
        isSample: true,
        isPublished: true,
        featured: true,
        updatedAt: now,
      },
    ],
    reviews: [],
    stores: [],
    faqs: [
      {
        id: "faq-1",
        category: "Product",
        question: "What product does Millet Mom offer?",
        answer:
          "Millet Mom focuses exclusively on our millet health mix powder, crafted to bring traditional nutrition into modern everyday lifestyles.",
        sortOrder: 1,
        isPublished: true,
      },
      {
        id: "faq-2",
        category: "Product",
        question: "Where can I find the verified ingredients and nutrition table?",
        answer:
          "Verified ingredient lists, allergen declarations, and nutritional values appear on the product packaging and are published on our Product page once confirmed by the Millet Mom team.",
        sortOrder: 2,
        isPublished: true,
      },
      {
        id: "faq-3",
        category: "Preparation",
        question: "How do I prepare Millet Mom Health Mix Powder?",
        answer:
          "Follow the recommended scoop ratio and cooking time printed on your physical product pack label. In general, whisk the mix smoothly into room-temperature milk or water and warm gently while stirring until it reaches your preferred consistency.",
        sortOrder: 3,
        isPublished: true,
      },
      {
        id: "faq-4",
        category: "Preparation",
        question: "How should I store the pouch after opening?",
        answer:
          "Keep it tightly sealed or transfer to a clean, airtight container stored in a cool, dry place away from direct sunlight and moisture. Always check the pack label for batch-specific best-before details.",
        sortOrder: 4,
        isPublished: true,
      },
      {
        id: "faq-5",
        category: "Ordering",
        question: "How can I place an order?",
        answer:
          "You can order directly through our website checkout (when online pricing and payment keys are active) or click any WhatsApp CTA to confirm pricing, pack sizes, and delivery directly with our team.",
        sortOrder: 5,
        isPublished: true,
      },
      {
        id: "faq-6",
        category: "Ordering",
        question: "What payment methods are accepted?",
        answer:
          "Online checkout uses Razorpay's secure payment gateway (UPI, cards, net banking, and wallets) once live credentials are enabled. Direct order enquiries can also be coordinated via WhatsApp.",
        sortOrder: 6,
        isPublished: true,
      },
      {
        id: "faq-7",
        category: "Shipping & Returns",
        question: "Where do you deliver and what are the shipping timelines?",
        answer:
          "Millet Mom starts with a focus on South India with plans to expand nationwide. Exact shipping fees and estimated delivery timelines are shown on our Shipping Policy page and confirmed at checkout or on WhatsApp.",
        sortOrder: 7,
        isPublished: true,
      },
      {
        id: "faq-8",
        category: "Shipping & Returns",
        question: "What if I receive a damaged or incorrect pack?",
        answer:
          "Please reach out promptly via our Contact page or WhatsApp with your order reference and photos of the package so our team can assist in accordance with our Refund and Return Policy.",
        sortOrder: 8,
        isPublished: true,
      },
      {
        id: "faq-9",
        category: "Support",
        question: "Can retailers or stores stock Millet Mom?",
        answer:
          "Yes — we welcome enquiries from retail partners across South India. Please select 'Retail & Wholesale' on our Contact page or reach out via WhatsApp.",
        sortOrder: 9,
        isPublished: true,
      },
    ],
    orders: [],
    payments: [],
    enquiries: [],
    subscribers: [],
    adminUsers: [],
  };
}
