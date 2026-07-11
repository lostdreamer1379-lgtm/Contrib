import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, X } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

/**
 * Registers the service worker and surfaces the two states a PWA needs to
 * communicate to the user:
 *  - "offlineReady": first install finished precaching — a quiet one-off
 *    toast, since there's nothing to act on.
 *  - "needRefresh": a new version was fetched in the background — a
 *    persistent (non-auto-dismissing) banner with an explicit reload
 *    action, since silently swapping the app shell under an active user
 *    could lose in-progress state.
 */
export function PwaUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError: (error) => {
      // eslint-disable-next-line no-console
      console.error("Service worker registration failed:", error);
    },
  });

  React.useEffect(() => {
    if (offlineReady) {
      toast.success("Ready to work offline", "Contrib will keep working without a connection.");
      setOfflineReady(false);
    }
  }, [offlineReady, setOfflineReady]);

  const [reloading, setReloading] = React.useState(false);

  return (
    <AnimatePresence>
      {needRefresh && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          className="fixed inset-x-4 z-[90] mx-auto flex max-w-sm items-center gap-3 rounded-lg border border-base-border bg-base-raised p-3.5 shadow-card bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-6 md:right-6 md:mx-0"
        >
          <RefreshCw className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">Update available</p>
            <p className="text-xs text-ink-muted">Reload to get the latest version of Contrib.</p>
          </div>
          <Button
            size="sm"
            loading={reloading}
            onClick={() => {
              setReloading(true);
              updateServiceWorker(true);
            }}
          >
            Reload
          </Button>
          <button
            onClick={() => setNeedRefresh(false)}
            aria-label="Dismiss update notification"
            className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-faint hover:text-ink sm:h-6 sm:w-6"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small helper other components can use to react to browser online/offline
 * transitions consistently (e.g. warning before a mutation that needs the
 * network). Not currently wired into every mutation — mutations already
 * surface a friendly "offline" error via services/errors.ts when a request
 * fails — but exported here as the single source of truth for connectivity
 * state if that's needed elsewhere. */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = React.useState(() => navigator.onLine);
  React.useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => {
      setOnline(false);
      toast.error("You're offline", "Changes won't save until your connection is back.");
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);
  return online;
}
