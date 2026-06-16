import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";
import { Mail, Bug, Shield, CreditCard } from "lucide-react";

export default function ContactPage() {
  return (
    <LegalPageLayout title="Get in touch">
      <div className="max-w-2xl mx-auto text-center space-y-12">
        <div className="space-y-4">
          <p className="text-lg text-white/70">
            We're a small team building ScaleDock in India.
          </p>
          <p className="text-lg text-white/70">
            We read every message and respond within 1–2 business days.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12">
          {/* General */}
          <a 
            href="mailto:hello@scaledock.in"
            className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#111] border border-white/10 hover:border-violet-500/50 hover:bg-[#141414] transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-violet-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mail className="w-6 h-6 text-violet-400" />
            </div>
            <h3 className="font-display font-semibold text-white">General Enquiries</h3>
            <span className="text-white/40 text-sm font-mono">hello@scaledock.in</span>
          </a>

          {/* Billing */}
          <a 
            href="mailto:billing@scaledock.in"
            className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#111] border border-white/10 hover:border-violet-500/50 hover:bg-[#141414] transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CreditCard className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-display font-semibold text-white">Billing & Payments</h3>
            <span className="text-white/40 text-sm font-mono">billing@scaledock.in</span>
          </a>

          {/* Privacy */}
          <a 
            href="mailto:privacy@scaledock.in"
            className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#111] border border-white/10 hover:border-violet-500/50 hover:bg-[#141414] transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="font-display font-semibold text-white">Privacy & Legal</h3>
            <span className="text-white/40 text-sm font-mono">privacy@scaledock.in</span>
          </a>

          {/* Bugs */}
          <a 
            href="mailto:bugs@scaledock.in"
            className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#111] border border-white/10 hover:border-violet-500/50 hover:bg-[#141414] transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Bug className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="font-display font-semibold text-white">Bug Reports</h3>
            <span className="text-white/40 text-sm font-mono">bugs@scaledock.in</span>
          </a>
        </div>

        {/* Social */}
        <div className="pt-8 border-t border-white/5 mt-12 flex flex-col items-center justify-center">
          <p className="text-white/40 text-sm mb-4">Or find us on Instagram:</p>
          <a 
            href="https://instagram.com/scaledock.in/" 
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          >
            <img src="/instagram.png" alt="Instagram" className="w-5 h-5 opacity-70 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
            <span>@scaledock.in</span>
          </a>
        </div>
      </div>
    </LegalPageLayout>
  );
}
