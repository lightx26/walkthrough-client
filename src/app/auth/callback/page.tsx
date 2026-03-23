"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoginWithGitHub } from "@/hooks/use-auth";

const LoadingSpinner = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="space-y-3 text-center">
        <div className="mx-auto size-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
        <p className="text-sm text-muted-foreground">Signing in...</p>
      </div>
    </div>
  );
};

const CallbackHandler = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const loginMutation = useLoginWithGitHub();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const savedState = sessionStorage.getItem("oauth_state");

    sessionStorage.removeItem("oauth_state");

    if (!code || !state || state !== savedState) {
      router.replace("/login");
      return;
    }

    loginMutation.mutate(code, {
      onSuccess: () => router.replace("/"),
      onError: () => {},
    });
  }, [searchParams, router, loginMutation]);

  if (loginMutation.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-sm space-y-4 px-4 text-center">
          <h2 className="text-xl font-semibold text-destructive">
            Authentication failed
          </h2>
          <p className="text-sm text-muted-foreground">
            Something went wrong during sign in. Please try again.
          </p>
          <a
            href="/login"
            className="inline-block text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Back to login
          </a>
        </div>
      </div>
    );
  }

  return <LoadingSpinner />;
};

const AuthCallbackPage = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <CallbackHandler />
    </Suspense>
  );
};

export default AuthCallbackPage;
