import { Separator } from "@heroui/react";

export function AuthLayoutDivider() {
  return (
    <div className="flex items-center gap-6 text-sm text-muted">
      <Separator isDecorative className="flex-1" />
      <span>or</span>
      <Separator isDecorative className="flex-1" />
    </div>
  );
}
