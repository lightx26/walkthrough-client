"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { useWalkthrough } from "@/hooks/use-walkthrough";
import { usePullRequestFiles } from "@/hooks/use-github";
import { WalkthroughBuilder } from "@/components/walkthrough/walkthrough-builder";
import { Skeleton } from "@/components/ui/skeleton";

interface EditWalkthroughPageProps {
  params: Promise<{
    owner: string;
    repo: string;
    number: string;
    walkthroughId: string;
  }>;
}

function EditWalkthroughContent({ params }: EditWalkthroughPageProps) {
  const { owner, repo, number, walkthroughId } = use(params);
  const pullNumber = parseInt(number, 10);

  const {
    data: walkthroughData,
    isLoading: walkthroughLoading,
    isError: walkthroughError,
  } = useWalkthrough(walkthroughId);
  const {
    data: filesData,
    isLoading: filesLoading,
  } = usePullRequestFiles(owner, repo, pullNumber);

  const walkthrough = walkthroughData?.data;
  const fileChanges = filesData?.data?.items ?? [];
  const isLoading = walkthroughLoading || filesLoading;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Repositories
            </Link>
            <span>/</span>
            <Link
              href={`/repos/${owner}/${repo}/pulls`}
              className="hover:text-foreground"
            >
              {owner}/{repo}
            </Link>
            <span>/</span>
            <Link
              href={`/repos/${owner}/${repo}/pulls/${number}`}
              className="hover:text-foreground"
            >
              #{number}
            </Link>
            <span>/</span>
            <Link
              href={`/repos/${owner}/${repo}/pulls/${number}/walkthrough/${walkthroughId}`}
              className="hover:text-foreground"
            >
              Walkthrough
            </Link>
            <span>/</span>
            <span className="font-medium text-foreground">Edit</span>
          </div>
        </div>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        )}

        {walkthroughError && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load walkthrough.
          </div>
        )}

        {walkthrough && !isLoading && (
          <WalkthroughBuilder
            owner={owner}
            repo={repo}
            pullNumber={pullNumber}
            existingWalkthrough={walkthrough}
            fileChanges={fileChanges}
          />
        )}
      </main>
    </div>
  );
}

function EditWalkthroughPage(props: EditWalkthroughPageProps) {
  return (
    <AuthGuard>
      <EditWalkthroughContent {...props} />
    </AuthGuard>
  );
}

export default EditWalkthroughPage;
