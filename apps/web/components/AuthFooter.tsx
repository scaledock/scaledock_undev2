import Link from "next/link";
import Image from "next/image";

export function AuthFooter() {
  return (
    <footer className="w-full bg-transparent text-slate-500 py-6 px-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
          <Image src="/logo-removed-bg.png" alt="ScaleDock Logo" width={20} height={20} />
          <span className="text-sm font-semibold tracking-widest uppercase">Powered by ScaleDock</span>
        </div>
        
        <div className="flex flex-wrap justify-center gap-6 text-sm font-medium">
          <Link href="/help" className="hover:text-slate-900 transition-colors">Help</Link>
          <Link href="/contact" className="hover:text-slate-900 transition-colors">Contact</Link>
          <Link href="/privacy" className="hover:text-slate-900 transition-colors">Privacy</Link>
          <Link href="/refunds" className="hover:text-slate-900 transition-colors">Refunds</Link>
          <Link href="/terms" className="hover:text-slate-900 transition-colors">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
