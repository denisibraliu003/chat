import type { ReactNode } from "react";

/** Stacks the sign-in options; restyles form fields inside it to match. */
export function AuthLayoutBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 [--border-width-field:1px] [--field-border:var(--border)] [&_.input]:h-11 [&_.input]:rounded-xl [&_.input]:shadow-none [&_.label]:sr-only md:[&_.input]:h-10">
      {children}
    </div>
  );
}
