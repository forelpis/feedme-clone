import { Skeleton } from "@/components/ui/skeleton";

export function ResultSkeleton() {
  return (
    <div aria-label="변환 중" role="status" className="flex flex-col gap-3">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-6 h-28 w-full" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}
