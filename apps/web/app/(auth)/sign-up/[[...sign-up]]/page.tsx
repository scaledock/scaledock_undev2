import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex justify-center w-full">
      <SignUp 
        appearance={{
          elements: {
            formButtonPrimary: 
              "bg-brand-blue hover:bg-brand-blue/90 text-sm normal-case",
            card: "bg-white shadow-sm border border-slate-200 rounded-lg",
          }
        }}
        routing="path"
        path="/sign-up"
        fallbackRedirectUrl="/select-plan"
        signInUrl="/login"
      />
    </div>
  );
}
