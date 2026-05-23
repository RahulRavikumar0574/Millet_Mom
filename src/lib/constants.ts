export const BRAND = {
  name: "Millet Mom",
  tagline: "Ancient Nutrition. Modern Performance.",
  productName: "Daily Ritual Mix",
  price: 899,
  originalPrice: 1099,
  whatsapp: "919876543210",
  email: "hello@milletmom.in",
  instagram: "@milletmom",
  currency: "₹",
} as const;

export const INGREDIENTS = [
  {
    id: "millets",
    name: "Heritage Millets",
    description:
      "Foxtail, barnyard & kodo millets — slow-releasing energy from South Indian farms.",
    icon: "🌾",
    color: "from-sand-200 to-sand-300",
  },
  {
    id: "nuts",
    name: "Roasted Nuts",
    description:
      "Almonds & cashews for sustained protein and heart-healthy fats.",
    icon: "🥜",
    color: "from-terracotta-100 to-terracotta-200",
  },
  {
    id: "grains",
    name: "Ancient Grains",
    description:
      "Red rice & barley — fiber-rich foundations for gut wellness.",
    icon: "🫘",
    color: "from-forest-100 to-forest-200",
  },
  {
    id: "herbs",
    name: "Ayurvedic Herbs",
    description:
      "Ashwagandha & moringa — adaptogens for calm focus and vitality.",
    icon: "🌿",
    color: "from-forest-50 to-cream-200",
  },
  {
    id: "seeds",
    name: "Super Seeds",
    description: "Flax & chia for omega-3s and digestive balance.",
    icon: "✨",
    color: "from-sand-100 to-cream-200",
  },
  {
    id: "spices",
    name: "Warm Spices",
    description: "Cardamom & cinnamon — metabolism and natural sweetness.",
    icon: "🫖",
    color: "from-terracotta-50 to-sand-100",
  },
] as const;

export const BENEFITS = [
  { label: "High Protein", value: 18, suffix: "g", sublabel: "Per serving" },
  { label: "No Refined Sugar", value: 0, suffix: "g", sublabel: "Naturally sweet" },
  { label: "Gut Friendly", value: 100, suffix: "%", sublabel: "Prebiotic fiber" },
  { label: "12 Natural Ingredients", value: 12, suffix: "", sublabel: "Whole foods only" },
] as const;

export const RITUAL_STEPS = [
  {
    step: 1,
    title: "Scoop",
    description: "Two tablespoons of your daily ritual blend.",
    icon: "🥄",
  },
  {
    step: 2,
    title: "Blend",
    description: "Whisk into warm milk, water, or your favorite smoothie.",
    icon: "🫗",
  },
  {
    step: 3,
    title: "Fuel",
    description: "Sip mindfully. Feel sustained energy for hours.",
    icon: "⚡",
  },
] as const;

export const LIFESTYLE_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e?w=800&q=80",
    alt: "Morning fitness ritual",
    caption: "Performance",
  },
  {
    src: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80",
    alt: "Professional wellness",
    caption: "Focus",
  },
  {
    src: "https://images.unsplash.com/photo-1511895426328-acd305b68e52?w=800&q=80",
    alt: "Family nourishment",
    caption: "Together",
  },
] as const;

export const TESTIMONIALS = [
  {
    id: 1,
    name: "Priya S.",
    location: "Bangalore",
    text: "Replaced my sugary cereal. Energy lasts till lunch without the crash.",
    rating: 5,
  },
  {
    id: 2,
    name: "Arjun M.",
    location: "Mumbai",
    text: "Finally a health mix that doesn't taste like medicine. Premium quality.",
    rating: 5,
  },
  {
    id: 3,
    name: "Lakshmi R.",
    location: "Chennai",
    text: "My mother's recipes, elevated. The whole family drinks it now.",
    rating: 5,
  },
  {
    id: 4,
    name: "Dev K.",
    location: "Hyderabad",
    text: "Subscription is a no-brainer. Best morning ritual I've built in years.",
    rating: 5,
  },
  {
    id: 5,
    name: "Ananya P.",
    location: "Delhi",
    text: "Gut health improved in 3 weeks. The ingredient quality is obvious.",
    rating: 5,
  },
  {
    id: 6,
    name: "Rahul T.",
    location: "Pune",
    text: "Worth every rupee. Packaging feels like a luxury wellness brand.",
    rating: 5,
  },
] as const;

export const REVIEWS = [
  {
    id: 1,
    author: "Verified Buyer",
    title: "Game changer for busy mornings",
    body: "I was skeptical about another health powder, but the taste and texture are genuinely premium. No chalky aftertaste.",
    rating: 5,
    date: "March 2026",
    helpful: 47,
  },
  {
    id: 2,
    author: "Verified Buyer",
    title: "Best investment in my health",
    body: "Compared to imported superfood brands, this delivers better value with authentic Indian ingredients.",
    rating: 5,
    date: "February 2026",
    helpful: 32,
  },
  {
    id: 3,
    author: "Verified Buyer",
    title: "Kids love it too",
    body: "We blend it with banana and milk. Even my picky 8-year-old asks for it every morning.",
    rating: 4,
    date: "February 2026",
    helpful: 28,
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: "How do I prepare the Daily Ritual Mix?",
    a: "Add 2 tablespoons (30g) to 200ml warm milk or water. Whisk for 30 seconds. Optional: add honey or banana for sweetness.",
  },
  {
    q: "Is it suitable for diabetics?",
    a: "Our mix contains no refined sugar. However, please consult your physician as it contains natural carbohydrates from millets.",
  },
  {
    q: "What is the shelf life?",
    a: "12 months from manufacture when stored in a cool, dry place. Each pouch is nitrogen-flushed for freshness.",
  },
  {
    q: "Do you offer subscriptions?",
    a: "Yes — save 15% with monthly delivery. Pause, skip, or cancel anytime from your account.",
  },
  {
    q: "Is packaging sustainable?",
    a: "Our matte pouches use 40% post-consumer recycled material and are fully recyclable through our partner program.",
  },
] as const;

export const COMPARISON = {
  processed: [
    { label: "Refined sugar spike", value: 85 },
    { label: "Artificial flavors", value: 90 },
    { label: "Sustained energy", value: 25 },
    { label: "Gut health support", value: 15 },
  ],
  ritual: [
    { label: "Refined sugar spike", value: 5 },
    { label: "Artificial flavors", value: 0 },
    { label: "Sustained energy", value: 95 },
    { label: "Gut health support", value: 92 },
  ],
} as const;
