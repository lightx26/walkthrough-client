"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { PullRequestList } from "@/components/github/pr/pull-request-list";

interface PullsPageProps {
  params: Promise<{ owner: string; repo: string }>;
}

const PullsContent = ({ params }: PullsPageProps) => {
  const { owner, repo } = use(params);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Repositories
            </Link>
            <span>/</span>
            <span className="font-medium text-foreground">
              {owner}/{repo}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold">Pull Requests</h1>
        </div>

        <PullRequestList owner={owner} repo={repo} />
      </main>
    </div>
  );
};

const PullsPage = (props: PullsPageProps) => {
  return (
    <AuthGuard>
      <PullsContent {...props} />
    </AuthGuard>
  );
};

export default PullsPage;
