import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function RoadmapPage() {
  return (
    <LegalPageLayout title="Roadmap">
      <div className="max-w-2xl mx-auto space-y-8 text-white/70">
        <p>
          Here's what we are working on next for ScaleDock.
        </p>
        <ul className="list-disc pl-6 space-y-2 mt-4">
          <li>Razorpay full integration for subscriptions</li>
          <li>WhatsApp notifications for client portals</li>
          <li>Advanced permissions for team members</li>
        </ul>
      </div>
    </LegalPageLayout>
  );
}
