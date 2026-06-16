import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Button,
} from "@react-email/components";
import * as React from "react";

interface WeeklyDigestProps {
  agencyName: string;
  weekRange: string;
  summary: string;
  anomalies: { title: string; body: string; severity: "low" | "medium" | "high"; action: string }[];
  recommendations: { title: string; body: string }[];
  appUrl: string;
}

export const WeeklyDigest = ({
  agencyName = "Your Agency",
  weekRange = "May 24 - May 30",
  summary = "This is a placeholder summary. If you are seeing this, the actual content was not provided.",
  anomalies = [],
  recommendations = [],
  appUrl = "https://app.scaledock.in",
}: WeeklyDigestProps) => {
  return (
    <Html>
      <Head />
      <Preview>Your ScaleDock Weekly AI Digest is here</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Text style={logo}>ScaleDock</Text>
          </Section>
          
          <Heading style={heading}>Your week at a glance</Heading>
          <Text style={dateSubtitle}>{weekRange}</Text>
          
          <Text style={paragraph}>Hi {agencyName} Team,</Text>
          <Text style={paragraph}>{summary}</Text>
          
          <Hr style={hr} />

          {anomalies.length > 0 && (
            <Section>
              <Heading style={h2}>Things to watch</Heading>
              {anomalies.map((anomaly, idx) => (
                <div key={idx} style={anomalyCard}>
                  <Text style={{ ...anomalyTitle, color: getSeverityColor(anomaly.severity) }}>
                    â— {anomaly.title}
                  </Text>
                  <Text style={anomalyBody}>{anomaly.body}</Text>
                  <Text style={anomalyAction}>Action: {anomaly.action}</Text>
                </div>
              ))}
            </Section>
          )}

          {recommendations.length > 0 && (
            <Section>
              <Heading style={h2}>Recommended actions</Heading>
              {recommendations.map((rec, idx) => (
                <div key={idx} style={recCard}>
                  <Text style={recTitle}>{idx + 1}. {rec.title}</Text>
                  <Text style={recBody}>{rec.body}</Text>
                </div>
              ))}
            </Section>
          )}

          <Section style={ctaSection}>
            <Button style={button} href={`${appUrl}/ai-insights`}>
              Open ScaleDock Insights
            </Button>
          </Section>

          <Hr style={hr} />
          
          <Text style={footer}>
            ScaleDock, Inc. â€¢ AI generated based on your agency data.<br />
            To change your notification preferences, visit <Link href={`${appUrl}/profile`} style={link}>your profile settings</Link>.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default WeeklyDigest;

function getSeverityColor(severity: string) {
  switch (severity) {
    case "high": return "#e11d48";
    case "medium": return "#d97706";
    default: return "#2563eb";
  }
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px 20px",
  marginBottom: "64px",
  borderRadius: "8px",
  border: "1px solid #e2e8f0",
  maxWidth: "600px",
};

const header = {
  marginBottom: "32px",
};

const logo = {
  fontSize: "24px",
  fontWeight: "bold",
  color: "#2563eb",
  margin: "0",
};

const heading = {
  fontSize: "24px",
  fontWeight: "bold",
  margin: "0 0 4px 0",
  padding: "0",
  color: "#0f172a",
};

const dateSubtitle = {
  fontSize: "14px",
  color: "#64748b",
  margin: "0 0 24px 0",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#334155",
};

const h2 = {
  fontSize: "20px",
  fontWeight: "bold",
  margin: "24px 0 16px 0",
  color: "#0f172a",
};

const anomalyCard = {
  backgroundColor: "#f8fafc",
  padding: "16px",
  borderRadius: "6px",
  border: "1px solid #e2e8f0",
  marginBottom: "12px",
};

const anomalyTitle = {
  fontSize: "16px",
  fontWeight: "bold",
  margin: "0 0 8px 0",
};

const anomalyBody = {
  fontSize: "14px",
  lineHeight: "22px",
  color: "#475569",
  margin: "0 0 8px 0",
};

const anomalyAction = {
  fontSize: "12px",
  fontWeight: "bold",
  backgroundColor: "#e2e8f0",
  padding: "4px 8px",
  borderRadius: "4px",
  display: "inline-block",
  margin: "0",
  color: "#334155",
};

const recCard = {
  marginBottom: "16px",
};

const recTitle = {
  fontSize: "16px",
  fontWeight: "bold",
  color: "#334155",
  margin: "0 0 4px 0",
};

const recBody = {
  fontSize: "14px",
  lineHeight: "22px",
  color: "#64748b",
  margin: "0 0 0 20px",
};

const ctaSection = {
  textAlign: "center" as const,
  marginTop: "32px",
  marginBottom: "32px",
};

const button = {
  backgroundColor: "#2563eb",
  borderRadius: "6px",
  color: "#fff",
  fontSize: "16px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
  fontWeight: "bold",
};

const hr = {
  borderColor: "#e2e8f0",
  margin: "32px 0",
};

const footer = {
  color: "#94a3b8",
  fontSize: "12px",
  lineHeight: "20px",
  textAlign: "center" as const,
};

const link = {
  color: "#2563eb",
  textDecoration: "underline",
};
