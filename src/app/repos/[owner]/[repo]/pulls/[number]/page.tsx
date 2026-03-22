"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { PullRequestDetail } from "@/components/github/pr-details/pull-request-detail";

interface PullRequestPageProps {
  params: Promise<{ owner: string; repo: string; number: string }>;
}

const PullRequestContent = ({ params }: PullRequestPageProps) => {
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
            <span className="font-medium text-foreground">#{number}</span>
          </div>
        </div>

        <PullRequestDetail owner={owner} repo={repo} pullNumber={pullNumber} />
      </main>
    </div>
  );
};

const PullRequestPage = (props: PullRequestPageProps) => {
  return (
    <AuthGuard>
      <PullRequestContent {...props} />
    </AuthGuard>
  );
};

export default PullRequestPage;
