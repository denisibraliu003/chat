import { Surface } from "@heroui/react";
import type { ReactNode } from "react";

import { AuthLayoutBody } from "~/modules/auth/components/auth-layout/auth-layout-body/auth-layout-body";
import { AuthLayoutDescription } from "~/modules/auth/components/auth-layout/auth-layout-description/auth-layout-description";
import { AuthLayoutDivider } from "~/modules/auth/components/auth-layout/auth-layout-divider/auth-layout-divider";
import { AuthLayoutFooter } from "~/modules/auth/components/auth-layout/auth-layout-footer/auth-layout-footer";
import { AuthLayoutHeader } from "~/modules/auth/components/auth-layout/auth-layout-header/auth-layout-header";
import { AuthLayoutLink } from "~/modules/auth/components/auth-layout/auth-layout-link/auth-layout-link";
import { AuthLayoutTitle } from "~/modules/auth/components/auth-layout/auth-layout-title/auth-layout-title";

function AuthLayoutRoot({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <Surface className="flex w-full max-w-md flex-col gap-8 rounded-3xl p-6 sm:p-12 dark:bg-surface/70">
        {children}
      </Surface>
    </main>
  );
}

export const AuthLayout = Object.assign(AuthLayoutRoot, {
  Header: AuthLayoutHeader,
  Title: AuthLayoutTitle,
  Description: AuthLayoutDescription,
  Body: AuthLayoutBody,
  Divider: AuthLayoutDivider,
  Footer: AuthLayoutFooter,
  Link: AuthLayoutLink,
});
