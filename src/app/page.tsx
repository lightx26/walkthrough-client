"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { RepositoryList } from "@/components/github/repo/repository-list";

const DashboardContent = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <RepositoryList />
      </main>
    </div>
  );
};

const HomePage = () => {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
};

export default HomePage;
