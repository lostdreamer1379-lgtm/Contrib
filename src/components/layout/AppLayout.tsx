import * as React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { MobileNav } from "./MobileNav";
import { PageTransition } from "./PageTransition";
import { Skeleton } from "@/components/ui/skeleton";

// Shown only for the brief moment a lazy-loaded page chunk is being
// fetched (effectively instant on repeat visits, since the chunk is
// cached after the first load). The shell around it — sidebar, top bar,
// mobile nav — stays mounted the whole time.
function PageContentFallback() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-dvh bg-black">
      <Sidebar />
      <div className="flex min-h-dvh flex-1 flex-col">
        <TopBar />
        <main className="flex-1 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pt-6 md:px-8 md:pb-10">
          <div className="mx-auto w-full max-w-5xl">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <React.Suspense fallback={<PageContentFallback />}>
                  <Outlet />
                </React.Suspense>
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
