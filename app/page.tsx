"use client";

import { useState } from "react";
import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Treasury } from "@/components/landing/treasury";
import { WhyEgyptfi } from "@/components/landing/why-egyptfi";
import { Audience } from "@/components/landing/audience";
import { About } from "@/components/landing/about";
import { LandingFooter } from "@/components/landing/landing-footer";
import { StackLayer } from "@/components/landing/stack-layer";
import { SignupModal } from "@/components/signup-modal";

export default function HomePage() {
  const [showSignupModal, setShowSignupModal] = useState(false);

  const handleGetStarted = () => setShowSignupModal(true);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Outside the scroll stack: a layer's blur filter would trap a fixed child inside it. */}
      <LandingNav onScrollToSection={scrollToSection} />

      <main>
        {/* Scroll stack: the hero and each "How it works" panel stick, the next slides over. */}
        <div className="relative">
          <StackLayer className="relative bg-background motion-safe:md:sticky motion-safe:md:top-[min(0px,calc(100svh-640px))]">
            <Hero onGetStarted={handleGetStarted} />
          </StackLayer>
          <HowItWorks />
        </div>
        <Treasury onGetStarted={handleGetStarted} />
        <WhyEgyptfi />
        <Audience />
        <About onGetStarted={handleGetStarted} />
      </main>

      <LandingFooter onScrollToSection={scrollToSection} />

      <SignupModal
        isOpen={showSignupModal}
        onClose={() => setShowSignupModal(false)}
      />
    </div>
  );
}
