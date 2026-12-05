import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function AuthLayoutLink({
  to,
  children,
}: {
  to: "/sign-in" | "/sign-up";
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline"
    >
      {children}
    </Link>
  );
}
