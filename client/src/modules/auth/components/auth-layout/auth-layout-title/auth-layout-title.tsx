import { Typography } from "@heroui/react";
import type { ReactNode } from "react";

export function AuthLayoutTitle({ children }: { children: ReactNode }) {
  return (
    <Typography.Heading
      level={1}
      className="text-2xl font-[450] tracking-normal"
    >
      {children}
    </Typography.Heading>
  );
}
