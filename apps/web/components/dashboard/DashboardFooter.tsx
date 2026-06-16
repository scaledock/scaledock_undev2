export function DashboardFooter() {
  return (
    <footer className="mt-16 pb-6 border-t border-slate-200 pt-6 px-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Watermark / Brand */}
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-slate-400 text-sm">ScaleDock</span>
          <span className="text-slate-400 text-xs font-mono">BETA</span>
        </div>

        {/* Legal Links */}
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <a href="https://scaledock.in/privacy-policy" target="_blank" className="text-slate-400 hover:text-slate-600 text-xs transition-colors font-mono">
            Privacy Policy
          </a>
          <span className="text-slate-300">·</span>
          <a href="https://scaledock.in/terms-of-use" target="_blank" className="text-slate-400 hover:text-slate-600 text-xs transition-colors font-mono">
            Terms of Use
          </a>
          <span className="text-slate-300">·</span>
          <a href="https://scaledock.in/refund-policy" target="_blank" className="text-slate-400 hover:text-slate-600 text-xs transition-colors font-mono">
            Refund Policy
          </a>
          <span className="text-slate-300">·</span>
          <a href="https://scaledock.in/contact" target="_blank" className="text-slate-400 hover:text-slate-600 text-xs transition-colors font-mono">
            Contact
          </a>
        </div>

        {/* Right side: Made with love */}
        <div className="text-slate-400 text-xs font-mono flex items-center">
          Made with <span className="text-red-500 mx-1">❤️</span> in India
        </div>
      </div>
    </footer>
  )
}
