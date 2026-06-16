import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh]">
      {/* Left pane - Branding */}
      <div className="hidden lg:flex flex-col w-1/2 bg-[#0F172A] text-white p-12 justify-between">
        <div>
          <Image src="/logo.png" alt="ScaleDock Logo" width={200} height={40} className="mb-12" />
          <h1 className="text-4xl font-bold leading-tight mb-6">
            One Dock,<br />
            Infinite Solutions
          </h1>
          <p className="text-lg text-slate-300 max-w-md">
            The all-in-one operating system for high-performance Indian digital marketing agencies.
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="w-12 h-12 rounded-full bg-brand-blue flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-400">Powered by ScaleDock AI</p>
        </div>
      </div>

      {/* Right pane - Form */}
      <div className="flex flex-1 flex-col bg-[#F8FAFC] p-4 lg:p-8 overflow-y-auto">
        <div className="w-full max-w-4xl m-auto flex justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}
