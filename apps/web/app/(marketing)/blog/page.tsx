import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function BlogPage() {
  return (
    <LegalPageLayout title="Blog">
      <div className="max-w-2xl mx-auto space-y-8 text-white/70">
        <p>
          Welcome to the ScaleDock blog.
        </p>
        <p>
          We'll be sharing updates, tutorials, and agency growth tips here soon.
        </p>
      </div>
    </LegalPageLayout>
  );
}
