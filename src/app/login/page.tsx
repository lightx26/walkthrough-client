"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { LoginButton } from "@/components/auth/login-button";

export default function LoginPage() {
  const isAuthenticated = useIsAuthenticated();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm space-y-8 px-4">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Walkthrough</h1>
          <p className="text-muted-foreground">
            Structured code review for GitHub Pull Requests
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
          <p className="text-sm text-center text-muted-foreground">
            Sign in to create and view walkthroughs for your PRs
          </p>
          <LoginButton />
        </div>
      </div>
    </div>
  );
}
