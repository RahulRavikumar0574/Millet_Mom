# Millet Mom — Premium Wellness Ecommerce

A cinematic, luxury wellness landing page for an Indian health mix brand. Built with Next.js 15, Tailwind CSS, Framer Motion, GSAP, and Lenis smooth scrolling.

## Features

- **10 premium sections**: Hero, lifestyle story, ingredients, breakfast comparison, 3D product showcase, daily ritual timeline, benefits counters, testimonial reel, brand story panels, final CTA
- **E-commerce**: Sticky cart bar, drawer checkout, subscription option, bundle upsell, Amazon-style reviews, FAQ accordion, WhatsApp integration
- **Animations**: GSAP ScrollTrigger reveals, Framer Motion interactions, grain particles, mouse-follow glow, parallax hero, loading screen
- **Design**: Dark/light mode, sand/forest/cream/terracotta palette, Cormorant + DM Sans typography

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Customize

Edit `src/lib/constants.ts` for brand name, pricing, WhatsApp number, ingredients, and copy.

## Stack

- Next.js 15 (App Router)
- React 19
- Tailwind CSS 3
- Framer Motion 11
- GSAP 3 + ScrollTrigger
- Lenis (smooth scroll)

## Build

```bash
npm run build
npm start
```

## Deploy to Vercel

**Option A — CLI (from project root):**

```bash
npx vercel          # preview deployment
npx vercel --prod   # production
```

**Option B — GitHub:** Push this repo to GitHub, then import the project at [vercel.com/new](https://vercel.com/new). Vercel auto-detects Next.js.

First-time CLI: run `npx vercel login` if prompted.
