import { SignIn } from "@clerk/nextjs";

export default function LoginPage() {
  return (
    <div className="flex justify-center w-full">
      <SignIn 
        appearance={{
          elements: {
            formButtonPrimary: 
              "bg-brand-blue hover:bg-brand-blue/90 text-sm normal-case",
            card: "bg-white shadow-sm border border-slate-200 rounded-lg",
          }
        }}
        routing="path"
        path="/login"
        fallbackRedirectUrl="/onboarding"
        signUpUrl="/sign-up"
      />
    </div>
  );
}
