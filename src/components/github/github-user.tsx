"use client";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import React from "react";

interface GithubUserProps {
  login: string;
  avatarUrl: string;
}

export function GithubUser({ login, avatarUrl }: GithubUserProps) {
  const openProfile = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(`https://github.com/${login}`, "_blank", "noopener,noreferrer");
  };

  return (
    <span
      className="inline-flex items-center gap-1 hover:underline"
      onClick={openProfile}
    >
      <Avatar size="sm">
        <AvatarImage src={avatarUrl} alt={login} />
        <AvatarFallback>{login[0].toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="font-semibold">{login}</span>
    </span>
  );
}
