import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface GithubUserProps {
  login: string;
  avatarUrl: string;
}

export function GithubUser({ login, avatarUrl }: GithubUserProps) {
  return (
    <a
      href={`https://github.com/${login}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 hover:underline"
    >
      <Avatar size="sm">
        <AvatarImage src={avatarUrl} alt={login} />
        <AvatarFallback>{login[0].toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="font-semibold">{login}</span>
    </a>
  );
}
