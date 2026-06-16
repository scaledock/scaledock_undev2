import { Navbar } from "@/components/marketing/Navbar";
import { Hero } from "@/components/marketing/Hero";
import { ProblemSolution } from "@/components/marketing/ProblemSolution";
import { FeaturesBento } from "@/components/marketing/FeaturesBento";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { Pricing } from "@/components/marketing/Pricing";
import { FAQ } from "@/components/marketing/FAQ";
import { CTA } from "@/components/marketing/Testimonials";
import { Footer } from "@/components/marketing/Footer";

export default function MarketingPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen text-white font-sans selection:bg-violet-500/30">
      <Navbar />
      <main>
        <Hero />
        <ProblemSolution />
        <FeaturesBento />
        <HowItWorks />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
