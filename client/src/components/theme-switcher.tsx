import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react";

/**
 * The appearance preference a visitor can choose. This is the saved intent, not
 * the appearance currently on screen: `system` resolves to light or dark from
 * the device, so the selected option and the rendered theme differ by design.
 */
export type ThemeMode = "light" | "dark" | "system";

/** Rendered in this order: Light, Dark, System. */
const THEME_MODE_OPTIONS: readonly {
	icon: LucideIcon;
	label: string;
	mode: ThemeMode;
}[] = [
	{ icon: Sun, label: "Light", mode: "light" },
	{ icon: Moon, label: "Dark", mode: "dark" },
	{ icon: Monitor, label: "System", mode: "system" },
];

/**
 * Narrows an arbitrary persisted theme string to a mode the switcher can show,
 * falling back to `system`. Keeps exactly one option selected even when the
 * stored preference is missing or unrecognized.
 */
export function toThemeMode(theme: string): ThemeMode {
	const match = THEME_MODE_OPTIONS.find((option) => option.mode === theme);

	return match?.mode ?? "system";
}

/**
 * The capsule track. A quiet secondary surface reads as charcoal in dark mode
 * and as a neutral grey in light mode, so the raised fill below has something
 * to sit on in either appearance.
 */
const groupClassName = "gap-0.5 rounded-full bg-surface-secondary p-1";

/**
 * Unselected icons stay muted. The selected option takes the `segment` fill —
 * white in light mode, a lighter charcoal in dark mode — so it reads as a
 * raised circle inset in the capsule in either appearance. HeroUI's accent
 * focus ring is left intact so keyboard focus stays distinct from selection.
 */
const toggleClassName = [
	"rounded-full text-muted",
	"data-[selected=true]:bg-segment",
	"data-[selected=true]:text-segment-foreground",
	"data-[selected=true]:shadow-surface",
].join(" ");

type ThemeSwitcherProps = {
	/** The saved preference to show as selected. */
	mode: ThemeMode;
	/** Called with the newly chosen preference. */
	onModeChange: (mode: ThemeMode) => void;
};

/**
 * Compact Light / Dark / System appearance switcher. It renders the preference
 * it is given and reports changes; resolving, applying, and persisting the
 * theme belongs to the app's single theme controller in `routes/__root.tsx`.
 *
 * React Aria renders a single-selection group as a `radiogroup` of `radio`s, so
 * the group's `aria-label` names the control, each button's `aria-label` names
 * an option, and selection is reported through `aria-checked`.
 */
export function ThemeSwitcher({ mode, onModeChange }: ThemeSwitcherProps) {
	return (
		<ToggleButtonGroup
			aria-label="Appearance"
			className={groupClassName}
			disallowEmptySelection
			isDetached
			onSelectionChange={(keys) => {
				const [key] = keys;

				if (key !== undefined) {
					onModeChange(toThemeMode(String(key)));
				}
			}}
			selectedKeys={[mode]}
			selectionMode="single"
			size="sm"
		>
			{THEME_MODE_OPTIONS.map(({ icon: Icon, label, mode: optionMode }) => (
				<ToggleButton
					aria-label={label}
					className={toggleClassName}
					id={optionMode}
					isIconOnly
					key={optionMode}
					variant="ghost"
				>
					<Icon aria-hidden="true" />
				</ToggleButton>
			))}
		</ToggleButtonGroup>
	);
}
