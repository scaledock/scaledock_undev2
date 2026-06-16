import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function AboutPage() {
  return (
    <LegalPageLayout title="About Us">
      <div className="max-w-2xl mx-auto space-y-8 text-white/70">
        <p>
          We are building ScaleDock to be the operating system for Indian digital marketing agencies.
        </p>
        <p>
          More information coming soon...
        </p>
      </div>
    </LegalPageLayout>
  );
}
