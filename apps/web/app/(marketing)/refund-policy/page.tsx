import { LegalPageLayout } from "@/components/marketing/LegalPageLayout";

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout title="Refund Policy" lastUpdated="June 2025">
      <div className="space-y-8">
        <section>
          <p className="mb-4">
            <strong>BETA NOTICE:</strong> ScaleDock is currently in beta and all features are currently free. This Refund Policy will apply when paid plans are introduced. We are being transparent about our policies before launch so you know what to expect.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">1. Beta Period</h2>
          <p>
            During the beta period, ScaleDock is offered free of charge. No payments are collected during beta, and therefore no refunds are applicable during this period.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">2. Free Trial</h2>
          <p>
            When paid plans launch, we will offer a <strong>14-day free trial</strong> with no credit card required. You can use the full platform during the trial and cancel before it ends without being charged.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">3. Subscription Refunds</h2>
          <p className="mb-4">Once paid plans are live:</p>
          <ul className="list-none space-y-4">
            <li>
              <strong>3.1 Monthly Plans:</strong> We do not offer refunds for monthly subscriptions that have already been billed. You may cancel at any time, and your access will continue until the end of the current billing period.
            </li>
            <li>
              <strong>3.2 Annual Plans:</strong> If you purchase an annual plan and are not satisfied, you may request a refund within <strong>7 days</strong> of the annual payment being charged. After 7 days, annual plan payments are non-refundable, but you may cancel to prevent renewal.
            </li>
            <li>
              <strong>3.3 Prorated Refunds:</strong> If you downgrade from a higher plan to a lower plan mid-cycle, we do not issue prorated refunds. The change takes effect from your next billing date.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">4. Eligible Refund Scenarios</h2>
          <p className="mb-2">We will issue a full refund if:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>You were charged twice for the same billing period (duplicate charge)</li>
            <li>You were charged after successfully cancelling your subscription</li>
            <li>A critical feature you subscribed for becomes permanently unavailable with no equivalent replacement</li>
            <li>There was a verified technical error on our end that prevented you from using the service for more than 72 consecutive hours during a paid period</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">5. Non-Refundable Scenarios</h2>
          <p className="mb-2">Refunds will NOT be issued for:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Change of mind after the 7-day annual refund window</li>
            <li>Failure to cancel before trial ends (if card is added in future)</li>
            <li>Dissatisfaction with AI Insights output (third-party AI quality is outside our control)</li>
            <li>Violation of our Terms of Use resulting in account suspension</li>
          </ul>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">6. How to Request a Refund</h2>
          <p className="mb-2">To request a refund:</p>
          <ol className="list-decimal pl-6 space-y-1 mb-4">
            <li>Email us at <strong>billing@scaledock.in</strong> with subject line: <code>Refund Request — [Your Email] — [Reason]</code></li>
            <li>Include your registered email, the date of charge, and the reason for the refund</li>
            <li>We will respond within 2 business days</li>
            <li>Approved refunds are processed within 5–7 business days and credited to your original payment method via Razorpay</li>
          </ol>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">7. GST</h2>
          <p>
            All payments (when applicable) will include GST as mandated by Indian law. Refunds will include the GST component proportionally.
          </p>
        </section>

        <section>
          <h2 className="text-white font-display text-2xl font-bold mb-4">8. Contact for Billing Issues</h2>
          <ul className="list-none space-y-1">
            <li>Email: <a href="mailto:billing@scaledock.in" className="text-violet-400 hover:text-violet-300">billing@scaledock.in</a></li>
            <li>Website: <a href="https://scaledock.in/contact" className="text-violet-400 hover:text-violet-300">scaledock.in/contact</a></li>
            <li>Response time: Within 2 business days</li>
          </ul>
        </section>
      </div>
    </LegalPageLayout>
  );
}
