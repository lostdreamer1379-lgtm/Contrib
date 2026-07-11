import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIsMobileViewport } from "@/hooks/use-media-query";

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;

interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /** Sticky action row pinned to the bottom of the dialog, outside the
   * scrollable body — the "primary action always visible" pattern used by
   * native bottom sheets (Google Keep, Notion Mobile). Shown on both the
   * mobile bottom sheet and the desktop centered dialog for consistency. */
  footer?: React.ReactNode;
}

const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  ({ className, children, footer, ...props }, ref) => {
    // Below the `sm` breakpoint, dialogs become full-width bottom sheets
    // that slide up from the bottom edge instead of centered modals that
    // scale in — the standard mobile pattern, and far easier to reach
    // one-handed than a centered box floating mid-screen.
    const isMobile = useIsMobileViewport();

    return (
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
        </DialogPrimitive.Overlay>
        <DialogPrimitive.Content ref={ref} asChild {...props}>
          <motion.div
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            transition={
              isMobile
                ? { type: "spring", damping: 32, stiffness: 320 }
                : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
            }
            className={cn(
              "fixed z-50 flex flex-col border-base-border bg-base-surface shadow-card",
              isMobile
                ? "inset-x-0 bottom-0 max-h-[90dvh] w-full rounded-t-2xl border-t"
                : "left-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border",
              className
            )}
          >
            {isMobile && (
              <div className="flex shrink-0 justify-center pt-2.5" aria-hidden="true">
                <div className="h-1 w-9 rounded-full bg-base-border" />
              </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>

            {footer && (
              <div
                className="shrink-0 border-t border-base-border p-4 sm:p-4"
                style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
              >
                {footer}
              </div>
            )}

            <DialogPrimitive.Close
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-base-raised hover:text-ink active:scale-90 focus-visible:outline-none"
              aria-label="Close"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    );
  }
);
DialogContent.displayName = "DialogContent";

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-4 flex flex-col gap-1 pr-11", className)} {...props} />
);

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold leading-snug text-ink", className)} {...props} />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm leading-relaxed text-ink-muted", className)} {...props} />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription };
