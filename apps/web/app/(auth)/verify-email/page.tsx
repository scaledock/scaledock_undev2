import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function VerifyEmailPage() {
  const session = await auth();

  if (!session.userId) {
    redirect("/login");
  }

  // If already verified, send to dashboard
  if (session.sessionClaims?.email_verified !== false) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">Check Your Inbox</h1>
      <p className="text-muted-foreground mb-6 max-w-md">
        We've sent a verification link to your email address. 
        Please click the link in the email to verify your account and access the dashboard.
      </p>
      <div className="flex gap-4">
        <a href="/" className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">
          I've verified my email
        </a>
      </div>
    </div>
  );
}
