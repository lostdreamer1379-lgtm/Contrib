import { Skeleton } from "@/components/ui/skeleton";

/** Shared full-screen loading state used both while auth is resolving and
 * while a lazy-loaded route chunk is being fetched, so the two loading
 * moments look identical instead of flashing two different treatments. */
export function PageFallback() {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
