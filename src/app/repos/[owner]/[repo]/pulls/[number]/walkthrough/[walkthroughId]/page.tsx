"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { useWalkthrough } from "@/hooks/use-walkthrough";
import { Skeleton } from "@/components/ui/skeleton";

interface WalkthroughPageProps {
  params: Promise<{
    owner: string;
    repo: string;
    number: string;
    walkthroughId: string;
  }>;
}

const WalkthroughContent = ({ params }: WalkthroughPageProps) => {
  const { owner, repo, number, walkthroughId } = use(params);
  const { data, isLoading, isError } = useWalkthrough(walkthroughId);

  const walkthrough = data?.data;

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

        {isError && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
            Failed to load walkthrough.
          </div>
        )}

        {walkthrough && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">{walkthrough.title}</h2>
              {walkthrough.description && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {walkthrough.description}
                </p>
              )}
            </div>

            {walkthrough.chapters.map((chapter) => (
              <div key={chapter.id} className="rounded-lg border">
                <div className="border-b px-4 py-3">
                  <h3 className="font-medium">{chapter.title}</h3>
                  {chapter.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {chapter.description}
                    </p>
                  )}
                </div>
                <div className="divide-y">
                  {chapter.files.map((file) => (
                    <div key={file.id} className="px-4 py-2 text-sm">
                      <span className="font-mono text-xs">{file.filename}</span>
                      {file.annotations.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {file.annotations.map((annotation) => (
                            <div
                              key={annotation.id}
                              className="rounded border-l-2 border-primary bg-primary/5 px-3 py-2 text-xs"
                            >
                              <span className="font-medium text-muted-foreground">
                                Lines {annotation.startLine}
                                {annotation.endLine !== annotation.startLine &&
                                  `-${annotation.endLine}`}
                                :
                              </span>{" "}
                              {annotation.content}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const WalkthroughPage = (props: WalkthroughPageProps) => {
  return (
    <AuthGuard>
      <WalkthroughContent {...props} />
    </AuthGuard>
  );
};

export default WalkthroughPage;
