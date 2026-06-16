import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

export function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-full mb-6">
        <ShieldAlert className="w-16 h-16 text-red-500" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight mb-4">403 — Access Denied</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md">
        You don't have permission to view this page or perform this action. 
        If you believe this is a mistake, please contact your agency owner.
      </p>
      <div className="flex gap-4">
        <Button asChild variant="default">
          <Link href="/dashboard">Return to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
