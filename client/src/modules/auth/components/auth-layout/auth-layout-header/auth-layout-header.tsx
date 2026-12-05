import type { ReactNode } from "react";

import { AuthLayoutLogo } from "~/modules/auth/components/auth-layout/auth-layout-logo/auth-layout-logo";

export function AuthLayoutHeader({ children }: { children: ReactNode }) {
  return (
    <header className="flex flex-col items-start gap-4">
      <AuthLayoutLogo />
      {children}
    </header>
  );
}
