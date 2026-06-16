"use client";

import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-16 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8 lg:gap-12">
        <div className="col-span-1 md:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-blue flex items-center justify-center relative overflow-hidden">
                <Image src="/logo-removed-bg.png" alt="ScaleDock Logo" layout="fill" objectFit="contain" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              ScaleDock
            </span>
          </div>
          <p className="text-sm max-w-xs">
            The all-in-one OS for modern marketing agencies. Manage clients, tasks, and profitability seamlessly.
          </p>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest pt-4">
            Powered by ScaleDock
          </p>
        </div>
        
        <div className="space-y-4 md:col-start-4">
          <h4 className="text-white font-semibold mb-4">Product</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
            <li><Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link></li>
            <li><Link href="/sign-up" className="hover:text-white transition-colors">Start Trial</Link></li>
            <li><Link href="/login" className="hover:text-white transition-colors">Login</Link></li>
          </ul>
        </div>

        <div className="space-y-4 md:col-start-5">
          <h4 className="text-white font-semibold mb-4">Legal & Support</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/help" className="hover:text-white transition-colors">Help Center</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/refunds" className="hover:text-white transition-colors">Refund Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-800 text-xs text-center">
        <p>&copy; {currentYear} ScaleDock. All rights reserved.</p>
      </div>
    </footer>
  );
}
