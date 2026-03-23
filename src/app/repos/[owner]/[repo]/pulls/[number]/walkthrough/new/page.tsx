"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { WalkthroughBuilder } from "@/components/walkthrough/walkthrough-builder";

interface NewWalkthroughPageProps {
  params: Promise<{ owner: string; repo: string; number: string }>;
}

const NewWalkthroughContent = ({ params }: NewWalkthroughPageProps) => {
  const { owner, repo, number } = use(params);
  const pullNumber = parseInt(number, 10);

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
            <span className="font-medium text-foreground">
              New Walkthrough
            </span>
          </div>
        </div>

        <WalkthroughBuilder
          owner={owner}
          repo={repo}
          pullNumber={pullNumber}
        />
      </main>
    </div>
  );
};

const NewWalkthroughPage = (props: NewWalkthroughPageProps) => {
  return (
    <AuthGuard>
      <NewWalkthroughContent {...props} />
    </AuthGuard>
  );
};

export default NewWalkthroughPage;
