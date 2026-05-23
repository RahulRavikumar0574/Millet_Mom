"use client";

import { useState, useCallback } from "react";
import { CartProvider } from "@/context/CartContext";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { GrainOverlay } from "@/components/layout/GrainOverlay";
import { MouseGlow } from "@/components/layout/MouseGlow";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyCart } from "@/components/layout/StickyCart";
import { Hero } from "@/components/sections/Hero";
import { LifestyleStory } from "@/components/sections/LifestyleStory";
import { IngredientExperience } from "@/components/sections/IngredientExperience";
import { WhyBreakfastFails } from "@/components/sections/WhyBreakfastFails";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { DailyRitual } from "@/components/sections/DailyRitual";
import { Benefits } from "@/components/sections/Benefits";
import { TestimonialReel } from "@/components/sections/TestimonialReel";
import { BrandStory } from "@/components/sections/BrandStory";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { Reviews } from "@/components/sections/Reviews";
import { FAQ } from "@/components/sections/FAQ";
import { WhatsAppFloat } from "@/components/sections/WhatsAppFloat";

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const handleLoadComplete = useCallback(() => setLoaded(true), []);

  return (
    <CartProvider>
      {!loaded && <LoadingScreen onComplete={handleLoadComplete} />}
      <SmoothScroll>
        <main
          className={`transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
        >
          <GrainOverlay />
          <MouseGlow />
          <Header />
          <Hero />
          <LifestyleStory />
          <IngredientExperience />
          <WhyBreakfastFails />
          <ProductShowcase />
          <DailyRitual />
          <Benefits />
          <TestimonialReel />
          <BrandStory />
          <Reviews />
          <FAQ />
          <FinalCTA />
          <Footer />
          <StickyCart />
          <WhatsAppFloat />
        </main>
      </SmoothScroll>
    </CartProvider>
  );
}
