import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="June 2025">
      <div className="space-y-8">
        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">1. Introduction</h2>
          <p>
            ScaleDock ("we", "our", "us") is committed to protecting your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your data when you use ScaleDock — a SaaS platform for digital marketing agencies available at scaledock.in and app.scaledock.in.
          </p>
          <p className="mt-2">
            By accessing or using ScaleDock, you agree to the collection and use of information as described in this policy.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">2. Information We Collect</h2>
          
          <h3 className="text-white text-lg font-semibold mt-4 mb-2">2.1 Information You Provide:</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Account registration data: name, email address, agency name, phone number</li>
            <li>Client data you add to the platform: client names, contact information, project details</li>
            <li>Billing information: processed securely via Razorpay (we do not store card details)</li>
            <li>Files and content you upload for approvals, reports, and deliverables</li>
            <li>Communications with our support team</li>
          </ul>

          <h3 className="text-white text-lg font-semibold mt-6 mb-2">2.2 Information Collected Automatically:</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Log data: IP address, browser type, pages visited, time and date of visits</li>
            <li>Device information: device type, operating system, unique device identifiers</li>
            <li>Usage data: features accessed, actions taken within the platform</li>
            <li>Cookies and similar tracking technologies (see Section 6)</li>
          </ul>

          <h3 className="text-white text-lg font-semibold mt-6 mb-2">2.3 Third-Party Data:</h3>
          <p>
            If you use the BYOK (Bring Your Own Key) AI feature, your prompts are sent to your configured AI provider (e.g., Groq). We do not store AI prompt content.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">3. How We Use Your Information</h2>
          <p className="mb-2">We use the information we collect to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Provide, operate, and maintain the ScaleDock platform</li>
            <li>Process payments and manage subscriptions via Razorpay</li>
            <li>Send transactional emails (account confirmations, invoices, alerts) via Resend</li>
            <li>Improve and personalize your experience</li>
            <li>Send important product updates and announcements (you may opt out of marketing emails)</li>
            <li>Respond to support requests</li>
            <li>Monitor platform security and prevent fraud</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">4. How We Share Your Information</h2>
          <p className="mb-2">We do not sell your personal data. We share data only with:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Clerk</strong> (authentication): manages user login and identity</li>
            <li><strong>Supabase</strong> (database): stores your platform data on secure servers</li>
            <li><strong>Razorpay</strong> (payments): processes billing transactions</li>
            <li><strong>Resend</strong> (email): sends transactional emails</li>
            <li><strong>Upstash / QStash</strong> (task queue): background job processing</li>
            <li><strong>Vercel</strong> (hosting): serves the platform</li>
            <li><strong>Sentry</strong> (error monitoring): captures technical errors to improve the platform</li>
            <li><strong>Legal requirements</strong>: if required by law, court order, or government authority</li>
          </ul>
          <p className="mt-4">
            All third-party providers are contractually required to maintain the confidentiality and security of your data.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">5. Data Storage & Security</h2>
          <p className="mb-2">
            Your data is stored on servers located in the United States (Supabase, Vercel). We implement industry-standard security measures including:
          </p>
          <ul className="list-disc pl-6 space-y-1 mb-4">
            <li>HTTPS encryption in transit</li>
            <li>Encrypted storage at rest</li>
            <li>Role-based access control within the platform</li>
            <li>Regular security reviews</li>
          </ul>
          <p>
            While we take strong measures to protect your data, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">6. Cookies</h2>
          <p className="mb-2">We use cookies and similar technologies to:</p>
          <ul className="list-disc pl-6 space-y-1 mb-4">
            <li>Keep you logged in (authentication cookies via Clerk)</li>
            <li>Remember your preferences</li>
            <li>Analyze platform usage (anonymized analytics)</li>
          </ul>
          <p>
            You can control cookies through your browser settings. Disabling certain cookies may affect platform functionality.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">7. Data Retention</h2>
          <p className="mb-2">We retain your data for as long as your account is active. If you delete your account:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Your personal data is deleted within 30 days</li>
            <li>Billing records may be retained for up to 7 years as required by Indian accounting law</li>
            <li>Anonymized usage data may be retained for analytics</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">8. Your Rights</h2>
          <p className="mb-2">You have the right to:</p>
          <ul className="list-disc pl-6 space-y-1 mb-4">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your account and data</li>
            <li>Opt out of marketing communications</li>
            <li>Export your data (contact us at privacy@scaledock.in)</li>
          </ul>
          <p>
            To exercise these rights, email us at <strong>privacy@scaledock.in</strong>.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">9. Children's Privacy</h2>
          <p>
            ScaleDock is intended for business use by adults (18+). We do not knowingly collect data from individuals under 18. If you believe a minor has provided us data, contact us immediately.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">10. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you via email and an in-app notice at least 7 days before any material changes take effect. Continued use of ScaleDock after changes constitutes acceptance of the updated policy.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">11. Contact Us</h2>
          <p className="mb-2">For privacy-related questions or requests:</p>
          <ul className="list-none space-y-1">
            <li>Email: <a href="mailto:privacy@scaledock.in" className="text-violet-400 hover:text-violet-300">privacy@scaledock.in</a></li>
            <li>Website: <a href="https://scaledock.in/contact" className="text-violet-400 hover:text-violet-300">scaledock.in/contact</a></li>
          </ul>
        </section>
      </div>
    </LegalPageLayout>
  );
}
