import { AICapabilitiesSection } from '../components/landing/AICapabilitiesSection'
import { BenefitsSection } from '../components/landing/BenefitsSection'
import { CallToAction } from '../components/landing/CallToAction'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { Footer } from '../components/landing/Footer'
import { HeroSection } from '../components/landing/HeroSection'
import { HowItWorksSection } from '../components/landing/HowItWorksSection'
import { Navbar } from '../components/landing/Navbar'
import { PlatformOverview } from '../components/landing/PlatformOverview'

export function LandingPage() {
  return (
    <div className="bg-aurora-landing relative min-h-screen overflow-x-clip text-[#18213B]">
      {/* Subtle pastel aurora ribbon glows inspired by reference light-glass aesthetic */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -left-28 top-12 h-80 w-80 rounded-full bg-[#A9DFFF]/30 blur-3xl" />
        <div className="absolute left-1/3 top-44 h-96 w-[34rem] rounded-full bg-[#C5B5FF]/24 blur-3xl" />
        <div className="absolute -right-24 top-20 h-80 w-80 rounded-full bg-[#D9C8FF]/32 blur-3xl" />
      </div>

      <Navbar />
      <main className="relative">
        <HeroSection />
        <PlatformOverview />
        <FeaturesSection />
        <AICapabilitiesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}
