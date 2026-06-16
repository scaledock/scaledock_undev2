import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

interface LegalPageLayoutProps {
  children: React.ReactNode;
  title: string;
  lastUpdated?: string;
}

export function LegalPageLayout({ children, title, lastUpdated }: LegalPageLayoutProps) {
  return (
    <div className="bg-[#0a0a0a] min-h-screen text-white/70 font-sans selection:bg-violet-500/30">
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-3xl mx-auto px-6">
          {/* BETA NOTICE BANNER */}
          <div className="bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm py-3 px-4 rounded-xl mb-12 font-mono flex items-start gap-3">
            <span className="shrink-0 text-violet-400">⚠️</span>
            <span>
              <strong>BETA NOTICE:</strong> ScaleDock is currently in beta. These policies apply to all beta users and may be updated prior to the official launch.
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            {title}
          </h1>
          
          {lastUpdated && (
            <p className="text-white/40 text-sm font-mono mb-12 border-b border-white/5 pb-8">
              Last Updated: {lastUpdated}
            </p>
          )}

          <div className="prose prose-invert prose-violet max-w-none prose-headings:font-display prose-headings:font-semibold prose-a:text-violet-400 prose-p:leading-relaxed">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
