import { Flame } from "lucide-react";
import { motion } from "framer-motion";

export function AuthLayout({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-black px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-base-border bg-base-surface">
            <Flame className="h-5 w-5 text-ember" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="text-sm text-ink-muted">{subtitle}</p>
        </div>
        <div className="rounded-lg border border-base-border bg-base-surface p-6 shadow-card">{children}</div>
      </motion.div>
    </div>
  );
}
