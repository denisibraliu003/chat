import { Display, Moon, Sun } from "@gravity-ui/icons";
import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { useTheme } from "next-themes";

const OPTIONS = [
  { key: "light", label: "Light", Icon: Sun },
  { key: "dark", label: "Dark", Icon: Moon },
  { key: "system", label: "System", Icon: Display },
] as const;

export function ThemeToggle() {
  const { theme = "system", setTheme } = useTheme();

  return (
    <ToggleButtonGroup
      aria-label="Theme"
      size="sm"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
      onSelectionChange={(keys) => {
        const [next] = keys;
        if (typeof next === "string") setTheme(next);
      }}
      className="gap-0 rounded-full bg-default p-0.5"
    >
      {OPTIONS.map(({ key, label, Icon }) => (
        <ToggleButton
          key={key}
          id={key}
          isIconOnly
          aria-label={label}
          className="rounded-full bg-transparent text-muted data-[selected=true]:bg-default-hover data-[selected=true]:text-foreground"
        >
          <Icon width={16} height={16} />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
