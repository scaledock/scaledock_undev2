import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
  Tailwind,
  Img,
} from "@react-email/components";
import * as React from "react";

export interface NotificationEmailProps {
  subject: string;
  body: string;
  actionUrl: string;
  agencyName: string;
}

export const NotificationEmail = ({
  subject = "Notification",
  body = "You have a new notification on ScaleDock.",
  actionUrl = "https://scaledock.in",
  agencyName = "ScaleDock",
}: NotificationEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>{subject}</Preview>
      <Tailwind>
        <Body className="bg-slate-50 my-auto mx-auto font-sans">
          <Container className="border border-solid border-slate-200 rounded-lg my-[40px] mx-auto p-[30px] w-[500px] bg-white">
            <Section className="mt-[10px] mb-[20px]">
              <Text className="text-slate-900 text-[20px] font-bold m-0 flex items-center gap-2">
                <span className="text-blue-600">Scale</span>Dock
              </Text>
            </Section>

            <Section className="mb-[20px]">
              <Heading className="text-slate-900 text-[22px] font-bold p-0 my-[10px] mx-0 leading-tight">
                {subject}
              </Heading>
              
              <Text className="text-slate-700 text-[15px] leading-[24px] mt-[16px]">
                {body}
              </Text>
            </Section>

            <Section className="mt-[32px] mb-[32px]">
              <Button
                className="bg-[#2563EB] rounded-md text-white text-[14px] font-semibold no-underline px-6 py-3"
                href={actionUrl}
              >
                Open ScaleDock
              </Button>
            </Section>
            
            <Hr className="border border-solid border-slate-200 my-[26px] mx-0 w-full" />
            
            <Text className="text-slate-400 text-[12px] leading-[20px] m-0">
              You're receiving this because you're a member of {agencyName} on ScaleDock. Manage your notification preferences in Settings.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default NotificationEmail;
