import * as React from "react";

export type ToastVariant = "default" | "success" | "destructive";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

type Listener = (toasts: ToastItem[]) => void;

const DURATIONS: Record<ToastVariant, number> = {
  default: 4500,
  success: 4000,
  // Errors stay up longer — they matter more and are often read while the
  // user is mid-task rather than watching the corner of the screen.
  destructive: 7000,
};

let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const timers = new Map<string, { timeoutId: number; remaining: number; startedAt: number }>();

function emit() {
  for (const listener of listeners) listener(toasts);
}

function dismiss(id: string) {
  const timer = timers.get(id);
  if (timer) {
    window.clearTimeout(timer.timeoutId);
    timers.delete(id);
  }
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

function scheduleDismiss(id: string, duration: number) {
  const timeoutId = window.setTimeout(() => dismiss(id), duration);
  timers.set(id, { timeoutId, remaining: duration, startedAt: Date.now() });
}

/** Pause a toast's auto-dismiss countdown — used while the user is hovering
 * or focused on it, so it doesn't disappear mid-read. */
function pause(id: string) {
  const timer = timers.get(id);
  if (!timer) return;
  window.clearTimeout(timer.timeoutId);
  timer.remaining -= Date.now() - timer.startedAt;
}

/** Resume the countdown from wherever it left off. */
function resume(id: string) {
  const timer = timers.get(id);
  if (!timer) return;
  const remaining = Math.max(timer.remaining, 800);
  timer.timeoutId = window.setTimeout(() => dismiss(id), remaining);
  timer.startedAt = Date.now();
}

export function toast(input: { title: string; description?: string; variant?: ToastVariant }) {
  const id = crypto.randomUUID();
  const variant = input.variant ?? "default";
  toasts = [...toasts, { id, variant, ...input }];
  emit();
  scheduleDismiss(id, DURATIONS[variant]);
  return id;
}

toast.success = (title: string, description?: string) => toast({ title, description, variant: "success" });
toast.error = (title: string, description?: string) => toast({ title, description, variant: "destructive" });

export function useToasts() {
  const [state, setState] = React.useState<ToastItem[]>(toasts);
  React.useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return { toasts: state, dismiss, pause, resume };
}
