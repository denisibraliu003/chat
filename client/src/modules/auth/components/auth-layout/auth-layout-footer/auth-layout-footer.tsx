import type { ReactNode } from "react";

export function AuthLayoutFooter({ children }: { children: ReactNode }) {
  return (
    <p className="pt-2 text-center text-xs leading-5 text-muted">{children}</p>
  );
}
