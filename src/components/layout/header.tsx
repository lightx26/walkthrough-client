"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import Image from "next/image";

export function Header() {
  const user = useCurrentUser();
  console.log("Current user:", user);
  const logoutMutation = useLogout();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold hover:opacity-80">
          Walkthrough
        </Link>

        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2">
              <Image
                src={user.avatarUrl}
                alt={user.displayName}
                width={28}
                height={28}
                className="rounded-full"
              />
              <span className="text-sm font-medium">{user.displayName}</span>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
