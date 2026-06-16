import { Navbar } from "@/components/marketing/Navbar";
import { Pricing } from "@/components/marketing/Pricing";
import { Footer } from "@/components/marketing/Footer";

export default function PricingPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen text-white font-sans selection:bg-violet-500/30">
      <Navbar />
      <main className="pt-20">
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
