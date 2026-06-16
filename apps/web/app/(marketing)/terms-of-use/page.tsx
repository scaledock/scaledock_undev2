import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function TermsOfUsePage() {
  return (
    <LegalPageLayout title="Terms of Use" lastUpdated="June 2025">
      <div className="space-y-8">
        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
          <p>
            By creating an account or using ScaleDock (available at scaledock.in and app.scaledock.in), you agree to be bound by these Terms of Use. If you do not agree, do not use the platform. These terms constitute a legally binding agreement between you ("Agency" or "User") and ScaleDock ("Company", "we", "us").
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">2. Description of Service</h2>
          <p className="mb-2">
            ScaleDock is a cloud-based SaaS platform that provides Indian digital marketing agencies with tools for client management, task tracking, approval workflows, billing, AI-powered insights, and lead pipeline management.
          </p>
          <p>
            During the beta period, features may be added, modified, or removed. We will communicate major changes via email.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">3. Beta Program</h2>
          <ul className="list-none space-y-2">
            <li><strong>3.1</strong> ScaleDock is currently in <strong>beta</strong>. The service is provided "as is" during this period.</li>
            <li><strong>3.2</strong> During beta, certain features may be free or offered at reduced pricing. Beta pricing does not guarantee permanent pricing.</li>
            <li><strong>3.3</strong> We may reset, modify, or terminate beta accounts with 7 days' notice if required for technical reasons.</li>
            <li><strong>3.4</strong> Your feedback during beta is valuable and may be used to improve the product. By providing feedback, you grant us the right to use it without compensation.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">4. Account Registration</h2>
          <ul className="list-none space-y-2">
            <li><strong>4.1</strong> You must be at least 18 years old and represent a legitimate business to use ScaleDock.</li>
            <li><strong>4.2</strong> You are responsible for maintaining the confidentiality of your account credentials.</li>
            <li><strong>4.3</strong> You are responsible for all activity that occurs under your account.</li>
            <li><strong>4.4</strong> You must provide accurate and complete information during registration.</li>
            <li><strong>4.5</strong> We reserve the right to suspend or terminate accounts that violate these terms.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">5. Acceptable Use</h2>
          <p className="mb-2">You agree NOT to use ScaleDock to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Upload or transmit illegal, harmful, or offensive content</li>
            <li>Violate any applicable Indian or international law</li>
            <li>Infringe on intellectual property rights of third parties</li>
            <li>Attempt to gain unauthorized access to the platform or other users' data</li>
            <li>Use the platform for spam or unsolicited communications</li>
            <li>Reverse engineer, decompile, or attempt to extract the source code</li>
            <li>Resell or white-label the platform without our written permission</li>
            <li>Use the platform to harm minors or engage in fraudulent activities</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">6. Client Data & Confidentiality</h2>
          <ul className="list-none space-y-2">
            <li><strong>6.1</strong> The data you add to ScaleDock about your clients belongs to you.</li>
            <li><strong>6.2</strong> We act as a data processor on your behalf. You are the data controller.</li>
            <li><strong>6.3</strong> You are responsible for obtaining appropriate consent from your clients to store their data in ScaleDock.</li>
            <li><strong>6.4</strong> We implement security measures as described in our Privacy Policy.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">7. Subscription & Payments</h2>
          <ul className="list-none space-y-2">
            <li><strong>7.1</strong> Paid plans (when launched) will be billed monthly or annually in Indian Rupees (INR) via Razorpay.</li>
            <li><strong>7.2</strong> Prices may change with 30 days' notice before the end of your current billing period.</li>
            <li><strong>7.3</strong> Taxes (including GST) may apply based on your business location and will be shown at checkout.</li>
            <li><strong>7.4</strong> Please refer to our Refund Policy for cancellation and refund terms.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">8. Intellectual Property</h2>
          <ul className="list-none space-y-2">
            <li><strong>8.1</strong> ScaleDock and its content, features, and technology are owned by us and protected by intellectual property laws.</li>
            <li><strong>8.2</strong> We grant you a limited, non-exclusive, non-transferable license to use the platform for your internal business purposes.</li>
            <li><strong>8.3</strong> Content you upload (client files, reports, creatives) remains your property. You grant us a limited license to process and display it as necessary to provide the service.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">9. BYOK (Bring Your Own Key) — AI Features</h2>
          <ul className="list-none space-y-2">
            <li><strong>9.1</strong> The AI Insights feature requires you to provide your own API key from a third-party AI provider (e.g., Groq, OpenAI).</li>
            <li><strong>9.2</strong> You are solely responsible for compliance with your AI provider's terms of service.</li>
            <li><strong>9.3</strong> We are not responsible for AI-generated content. You should verify all AI outputs before sharing with clients.</li>
            <li><strong>9.4</strong> Your API keys are stored encrypted. We access them only to make API calls on your behalf.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">10. Limitation of Liability</h2>
          <p className="mb-2">To the maximum extent permitted by applicable law:</p>
          <ul className="list-none space-y-2">
            <li><strong>10.1</strong> ScaleDock is provided "as is" without warranties of any kind.</li>
            <li><strong>10.2</strong> We are not liable for any indirect, incidental, special, or consequential damages.</li>
            <li><strong>10.3</strong> Our total liability to you in any month shall not exceed the amount you paid us in that month.</li>
            <li><strong>10.4</strong> During the beta period, the service is provided free of charge, and we provide no warranty of any kind.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">11. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless ScaleDock, its founders, employees, and partners from any claims, damages, or expenses arising from your violation of these terms or misuse of the platform.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">12. Termination</h2>
          <ul className="list-none space-y-2">
            <li><strong>12.1</strong> You may cancel your account at any time from the Settings page.</li>
            <li><strong>12.2</strong> We may suspend or terminate your account immediately for violation of these terms.</li>
            <li><strong>12.3</strong> Upon termination, you may export your data within 30 days before it is permanently deleted.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">13. Governing Law</h2>
          <p>
            These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Karnataka, India.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">14. Changes to Terms</h2>
          <p>
            We may modify these terms at any time. We will notify you via email at least 14 days before material changes take effect. Continued use after the effective date constitutes acceptance.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">15. Contact</h2>
          <p className="mb-2">For legal or terms-related queries:</p>
          <ul className="list-none space-y-1">
            <li>Email: <a href="mailto:legal@scaledock.in" className="text-violet-400 hover:text-violet-300">legal@scaledock.in</a></li>
            <li>Website: <a href="https://scaledock.in/contact" className="text-violet-400 hover:text-violet-300">scaledock.in/contact</a></li>
          </ul>
        </section>
      </div>
    </LegalPageLayout>
  );
}
