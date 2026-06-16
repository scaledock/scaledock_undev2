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
} from "@react-email/components";
import * as React from "react";

interface ApprovalNotificationEmailProps {
  approvalTitle: string;
  clientName: string;
  actionType: "sent_to_client" | "changes_requested" | "approved" | "new_comment";
  messageOrComment?: string;
  actionUrl: string;
}

export const ApprovalNotificationEmail = ({
  approvalTitle = "Monthly SEO Report",
  clientName = "Acme Corp",
  actionType = "sent_to_client",
  messageOrComment = "",
  actionUrl = "https://scaledock.com/approvals/123",
}: ApprovalNotificationEmailProps) => {
  let headline = "";
  let previewText = "";
  let buttonText = "View Approval";

  switch (actionType) {
    case "sent_to_client":
      headline = "New Approval Ready for Review";
      previewText = `A new creative requires your approval: ${approvalTitle}`;
      buttonText = "Review & Approve";
      break;
    case "changes_requested":
      headline = "Changes Requested";
      previewText = `${clientName} has requested changes on: ${approvalTitle}`;
      buttonText = "View Feedback";
      break;
    case "approved":
      headline = "Approval Granted! 🎉";
      previewText = `${clientName} has approved: ${approvalTitle}`;
      buttonText = "View Final Approval";
      break;
    case "new_comment":
      headline = "New Comment";
      previewText = `A new comment was added to ${approvalTitle}`;
      buttonText = "Reply to Comment";
      break;
  }

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-slate-50 my-auto mx-auto font-sans">
          <Container className="border border-solid border-slate-200 rounded-lg my-[40px] mx-auto p-[20px] w-[465px] bg-white">
            <Section className="mt-[32px]">
              <Heading className="text-slate-900 text-[24px] font-bold text-center p-0 my-[30px] mx-0">
                {headline}
              </Heading>
              
              <Text className="text-slate-700 text-[14px] leading-[24px]">
                Hello,
              </Text>
              
              <Text className="text-slate-700 text-[14px] leading-[24px]">
                {actionType === "sent_to_client" 
                  ? `Your agency has submitted **${approvalTitle}** for your review and approval.` 
                  : `There is an update regarding **${approvalTitle}**.`}
              </Text>

              {messageOrComment && (
                <Section className="bg-slate-50 rounded-md p-4 my-4 border border-slate-100">
                  <Text className="text-slate-600 text-[14px] italic m-0">
                    "{messageOrComment}"
                  </Text>
                </Section>
              )}

              <Section className="text-center mt-[32px] mb-[32px]">
                <Button
                  className="bg-blue-600 rounded-md text-white text-[12px] font-semibold no-underline text-center px-5 py-3"
                  href={actionUrl}
                >
                  {buttonText}
                </Button>
              </Section>
              
              <Hr className="border border-solid border-slate-200 my-[26px] mx-0 w-full" />
              
              <Text className="text-slate-400 text-[12px] leading-[24px]">
                Powered by ScaleDock
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default ApprovalNotificationEmail;
