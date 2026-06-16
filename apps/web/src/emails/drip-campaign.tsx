import { Html, Head, Preview, Body, Container, Section, Text, Heading, Link, Img } from '@react-email/components';
import * as React from 'react';

interface TemplateProps {
  firstName?: string;
  type: 'welcome' | 'day-3-tips' | 'day-7-feature' | 'trial-ending' | 'trial-ended';
}

const Footer = () => (
  <Section style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', marginTop: '40px', fontSize: '12px', color: '#6b7280', textAlign: 'center' }}>
    <Text style={{ margin: '0 0 10px 0' }}>Need help or have questions?</Text>
    <Text style={{ margin: '0 0 5px 0' }}>WhatsApp: +91 63634 39304</Text>
    <Text style={{ margin: '0 0 5px 0' }}>Email: scaledockofficial@gmail.com</Text>
    <Text style={{ margin: '0 0 0 0' }}>Website: <Link href="https://www.scaledock.in" style={{ color: '#2563EB', textDecoration: 'none' }}>www.scaledock.in</Link></Text>
  </Section>
);

export const DripEmailTemplate = ({ firstName, type }: TemplateProps) => {
  const nameStr = firstName ? ` ${firstName}` : '';

  let preview = '';
  let content = <></>;

  switch (type) {
    case 'welcome':
      preview = 'Your agency operating system is ready.';
      content = (
        <>
          <Heading style={{ fontSize: '24px', color: '#0F172A', marginBottom: '20px' }}>Welcome to ScaleDock{nameStr}!</Heading>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            We're thrilled to have you on board. ScaleDock is the ultimate platform for Indian digital marketing agencies to manage clients, projects, and growth.
          </Text>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            To get started, we recommend exploring your new Dashboard, setting up your team, and inviting your first client to the portal.
          </Text>
          <Section style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
            <Link href="https://app.scaledock.in" style={{ backgroundColor: '#2563EB', color: '#ffffff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
              Go to Dashboard
            </Link>
          </Section>
        </>
      );
      break;
    case 'day-3-tips':
      preview = 'Get the most out of your ScaleDock trial.';
      content = (
        <>
          <Heading style={{ fontSize: '24px', color: '#0F172A', marginBottom: '20px' }}>How to master ScaleDock</Heading>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            You've been using ScaleDock for a few days now! Here are 3 quick tips to maximize your workflow:
          </Text>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            1. <strong>Use AI Insights:</strong> Our AI will analyze your weekly data and provide actionable recommendations.<br />
            2. <strong>Client Portal:</strong> Give your clients a branded experience to view their projects and files.<br />
            3. <strong>Approval Workflows:</strong> Streamline content approvals by directly integrating them into your workflow.
          </Text>
        </>
      );
      break;
    case 'day-7-feature':
      preview = 'Give your clients a premium experience.';
      content = (
        <>
          <Heading style={{ fontSize: '24px', color: '#0F172A', marginBottom: '20px' }}>Elevate your client experience</Heading>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            ScaleDock's Client Portal allows you to offer a white-labeled dashboard for your clients to track progress, approve deliverables, and communicate effectively.
          </Text>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            Log in today to customize the portal with your brand colors and invite your clients!
          </Text>
        </>
      );
      break;
    case 'trial-ending':
      preview = "Don't lose access to your agency OS.";
      content = (
        <>
          <Heading style={{ fontSize: '24px', color: '#0F172A', marginBottom: '20px' }}>Action Required: Trial Ending</Heading>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            Your 14-day free trial of ScaleDock ends tomorrow. We hope you've enjoyed streamlining your agency's operations!
          </Text>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            To continue using ScaleDock without interruption, please upgrade your plan in the billing settings today.
          </Text>
          <Section style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
            <Link href="https://app.scaledock.in/settings/billing" style={{ backgroundColor: '#10B981', color: '#ffffff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
              Upgrade Now
            </Link>
          </Section>
        </>
      );
      break;
    case 'trial-ended':
      preview = 'Your trial has expired. Upgrade to restore access.';
      content = (
        <>
          <Heading style={{ fontSize: '24px', color: '#0F172A', marginBottom: '20px' }}>Trial Expired</Heading>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            Your ScaleDock free trial has officially ended. Your account is now paused, but your data is safe with us.
          </Text>
          <Text style={{ fontSize: '16px', color: '#334155', lineHeight: '24px' }}>
            Ready to come back? Choose a plan that fits your agency to restore full access instantly.
          </Text>
          <Section style={{ textAlign: 'center', marginTop: '30px', marginBottom: '30px' }}>
            <Link href="https://app.scaledock.in/select-plan" style={{ backgroundColor: '#2563EB', color: '#ffffff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
              Choose a Plan
            </Link>
          </Section>
        </>
      );
      break;
  }

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#f8fafc', padding: '40px 0', fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif' }}>
        <Container style={{ backgroundColor: '#ffffff', padding: '40px', borderRadius: '12px', margin: '0 auto', maxWidth: '600px', border: '1px solid #e2e8f0' }}>
          <Section style={{ textAlign: 'center', marginBottom: '30px' }}>
            <Text style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563EB', margin: '0' }}>ScaleDock</Text>
          </Section>
          
          {content}

          <Footer />
        </Container>
      </Body>
    </Html>
  );
};

export default DripEmailTemplate;
