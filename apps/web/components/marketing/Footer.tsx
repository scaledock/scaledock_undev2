import Link from "next/link";


export function Footer() {
  return (
    <footer className="bg-[#080808] border-t border-white/5 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Column 1: Brand */}
          <div className="flex flex-col items-start">
            <Link href="/" className="font-display font-bold text-white text-xl">
              ScaleDock
            </Link>
            <span className="mt-2 text-[10px] font-mono bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full px-2 py-0.5">
              BETA
            </span>
            <p className="text-white/30 text-sm mt-3 leading-relaxed">
              The operating system for Indian digital marketing agencies.
            </p>
            <p className="text-white/20 text-xs mt-6">
              &copy; {new Date().getFullYear()} ScaleDock. All rights reserved.
            </p>
          </div>

          {/* Column 2: Product */}
          <div className="flex flex-col gap-3">
            <h3 className="text-white/60 text-xs font-mono uppercase tracking-widest mb-1">
              Product
            </h3>
            <Link href="/#features" className="text-white/40 hover:text-white text-sm transition-colors">Features</Link>
            <Link href="/pricing" className="text-white/40 hover:text-white text-sm transition-colors">Pricing</Link>
            <Link href="/changelog" className="text-white/40 hover:text-white text-sm transition-colors">Changelog</Link>
            <Link href="/roadmap" className="text-white/40 hover:text-white text-sm transition-colors">Roadmap</Link>
          </div>

          {/* Column 3: Company */}
          <div className="flex flex-col gap-3">
            <h3 className="text-white/60 text-xs font-mono uppercase tracking-widest mb-1">
              Company
            </h3>
            <Link href="/about" className="text-white/40 hover:text-white text-sm transition-colors">About</Link>
            <Link href="/contact" className="text-white/40 hover:text-white text-sm transition-colors">Contact</Link>
            <Link href="/blog" className="text-white/40 hover:text-white text-sm transition-colors">Blog</Link>
          </div>

          {/* Column 4: Legal */}
          <div className="flex flex-col gap-3">
            <h3 className="text-white/60 text-xs font-mono uppercase tracking-widest mb-1">
              Legal
            </h3>
            <Link href="/privacy-policy" className="text-white/40 hover:text-white text-sm transition-colors">Privacy Policy</Link>
            <Link href="/terms-of-use" className="text-white/40 hover:text-white text-sm transition-colors">Terms of Use</Link>
            <Link href="/refund-policy" className="text-white/40 hover:text-white text-sm transition-colors">Refund Policy</Link>
            <Link href="/contact" className="text-white/40 hover:text-white text-sm transition-colors">Contact</Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-white/40 text-sm font-mono">
            Built in India 🇮🇳 &middot; Currently in Beta
          </p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com/scaledock.in/" target="_blank" rel="noreferrer" className="text-white/40 hover:text-white transition-colors">
              <img src="/instagram.png" alt="Instagram" className="w-5 h-5 opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
