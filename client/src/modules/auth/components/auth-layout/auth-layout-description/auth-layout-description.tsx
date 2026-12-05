import { Typography } from "@heroui/react";
import type { ReactNode } from "react";

export function AuthLayoutDescription({ children }: { children: ReactNode }) {
  return (
    <Typography.Paragraph className="text-lg leading-7 text-muted">
      {children}
    </Typography.Paragraph>
  );
}
