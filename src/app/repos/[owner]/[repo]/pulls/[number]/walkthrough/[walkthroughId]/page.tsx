"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { useWalkthrough } from "@/hooks/use-walkthrough";
import { usePullRequestFiles } from "@/hooks/use-github";
import { WalkthroughViewer } from "@/components/walkthrough/walkthrough-viewer";
import { CommentForm } from "@/components/walkthrough/comment-form";
import { CommentList } from "@/components/walkthrough/comment-list";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface WalkthroughPageProps {
  params: Promise<{
    owner: string;
    repo: string;
    number: string;
    walkthroughId: string;
  }>;
}

function WalkthroughContent({ params }: WalkthroughPageProps) {
  const { owner, repo, number, walkthroughId } = use(params);
  const {
    data: walkthroughData,
    isLoading: walkthroughLoading,
    isError: walkthroughError,
  } = useWalkthrough(walkthroughId);
  const {
    data: filesData,
    isLoading: filesLoading,
    isError: filesError,
  } = usePullRequestFiles(owner, repo, Number(number));

  const walkthrough = walkthroughData?.data;
  const fileChanges = filesData?.data?.items ?? [];
  const isLoading = walkthroughLoading || filesLoading;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-screen-xl px-4 py-8">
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
            <span className="font-medium text-foreground">Walkthrough</span>
          </div>
        </div>

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        )}

        {walkthroughError && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load walkthrough.
          </div>
        )}

        {filesError && !walkthroughError && (
          <div className="mb-4 rounded-lg border border-yellow-500/50 bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200">
            Could not load PR file diffs. Annotations will still be shown.
          </div>
        )}

        {walkthrough && (
          <>
            <WalkthroughViewer
              walkthrough={walkthrough}
              fileChanges={fileChanges}
            />

            <Separator className="my-8" />

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Comments</h3>
              <CommentForm walkthroughId={walkthroughId} />
              <CommentList walkthroughId={walkthroughId} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function WalkthroughPage(props: WalkthroughPageProps) {
  return (
    <AuthGuard>
      <WalkthroughContent {...props} />
    </AuthGuard>
  );
}

export default WalkthroughPage;
