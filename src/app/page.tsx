"use client";

import "@/app/style.css";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { ManifestoSection } from "@/components/landing/ManifestoSection";
import { InstagramEngineSection } from "@/components/landing/InstagramEngineSection";
import { BentoGridSection } from "@/components/landing/BentoGridSection";
import { DashboardPreviewSection } from "@/components/landing/DashboardPreviewSection";
import { BusinessHubSection } from "@/components/landing/BusinessHubSection";
import { KanbanSection } from "@/components/landing/KanbanSection";
import { PaymentsSection } from "@/components/landing/PaymentsSection";
import { CreatorProfileSection } from "@/components/landing/CreatorProfileSection";
import { PortfolioSection } from "@/components/landing/PortfolioSection";
import { RateCardSection } from "@/components/landing/RateCardSection";
import { BrandsRosterSection } from "@/components/landing/BrandsRosterSection";
import { ComparisonScaleSection } from "@/components/landing/ComparisonScaleSection";
import { FinaleCtaSection } from "@/components/landing/FinaleCtaSection";
import { useLenisScroll } from "@/hooks/use-lenis-gsap";



export default function Index() {
  const { scrollToSection } = useLenisScroll();

  return (
    <div className="min-h-screen bg-white text-black">
      <Navbar onNavigate={scrollToSection} />
      <main>
        <HeroSection onNavigate={scrollToSection} />
        <ManifestoSection />
        <InstagramEngineSection />
        <BentoGridSection />
        <DashboardPreviewSection />
        <BusinessHubSection />
        <KanbanSection />
        <PaymentsSection />
        <CreatorProfileSection />
        <PortfolioSection />
        <RateCardSection />
        <BrandsRosterSection />
        <ComparisonScaleSection />
        <FinaleCtaSection onNavigate={scrollToSection} />
      </main>
    </div>
  );
}
