import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-md border border-base-border bg-base-raised px-3 py-2 text-base text-ink placeholder:text-ink-faint transition-colors sm:h-10 sm:text-sm",
          "focus-visible:outline-none focus-visible:border-ember/60 focus-visible:ring-1 focus-visible:ring-ember/30",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
