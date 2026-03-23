import { Skeleton } from "@/components/ui/skeleton";

export const PullRequestListSkeleton = () => {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-lg border p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="mt-1 size-4 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-5 w-72" />
              <Skeleton className="mt-1 h-3 w-48" />
              <div className="mt-2 flex gap-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
