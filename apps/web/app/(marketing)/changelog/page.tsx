import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function ChangelogPage() {
  return (
    <LegalPageLayout title="Changelog">
      <div className="max-w-2xl mx-auto space-y-8 text-white/70">
        <p>
          See what's new in ScaleDock.
        </p>
        <div className="mt-8">
          <h3 className="text-white font-bold text-xl mb-2">v0.1.0 Beta</h3>
          <p className="mb-4">Initial Beta release with Client Portal, Tasks, and AI Insights.</p>
        </div>
      </div>
    </LegalPageLayout>
  );
}
