// biome-ignore-all lint/correctness/noComponentHookFactories: createForm is a module-scope factory by design
import { Eye, EyeSlash } from "@gravity-ui/icons";
import {
	Button,
	type ButtonProps,
	Checkbox,
	Description,
	FieldError,
	Input,
	Label,
	ListBox,
	Select,
	Spinner,
	TextArea,
	TextField,
} from "@heroui/react";
import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import {
	createContext,
	type FormEvent,
	type ReactNode,
	useContext,
	useState,
} from "react";
import type { z } from "zod";

const { fieldContext, formContext, useFormContext } = createFormHookContexts();

const { useAppForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {},
	formComponents: {},
});

type StringKeys<T> = {
	[K in keyof T]-?: T[K] extends string ? K : never;
}[keyof T] &
	string;

type KeysOfType<T, V> = {
	[K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T] &
	string;

type SelectOption = { value: string; label: string };

type FormTextareaProps<Values> = {
	name: StringKeys<Values>;
	label: string;
	description?: string;
	placeholder?: string;
	rows?: number;
	maxLength?: number;
};

type FormSelectProps<Values> = {
	name: StringKeys<Values>;
	label: string;
	description?: string;
	options: SelectOption[];
	placeholder?: string;
};

type FormMultiSelectProps<Values> = {
	name: KeysOfType<Values, string[]>;
	label: string;
	description?: string;
	options: SelectOption[];
	placeholder?: string;
};

type FormCheckboxProps<Values> = {
	name: KeysOfType<Values, boolean>;
	description?: string;
	children: ReactNode;
};

type AnyFieldApi<T> = {
	state: {
		value: unknown;
		meta: { isBlurred: boolean; errors: unknown[] };
	};
	handleChange: (v: T) => void;
	handleBlur: () => void;
};

/**
 * Binds a named field and computes the messages to display: errors appear
 * after blur or a submit attempt. The kit types `name` itself; TanStack's deep
 * field typing is bypassed here.
 */
function BoundField<T>({
	name,
	children,
}: {
	name: string;
	children: (field: AnyFieldApi<T>, messages: string[]) => ReactNode;
}) {
	const form = useFormContext();
	const AnyField = form.Field as unknown as (props: {
		name: string;
		children: (field: AnyFieldApi<T>) => ReactNode;
	}) => ReactNode;
	return (
		<AnyField name={name}>
			{(field) => {
				const attempted = form.state.submissionAttempts > 0;
				const messages =
					field.state.meta.isBlurred || attempted
						? issueMessages(field.state.meta.errors)
						: [];
				return children(field, messages);
			}}
		</AnyField>
	);
}

type FormInputProps<Values> = {
	name: StringKeys<Values>;
	label: string;
	description?: string;
	type?: "text" | "email" | "password";
	placeholder?: string;
	autoComplete?: string;
};

type FormProps<Values> = {
	defaultValues: Values;
	/** May return an error message or throw; either is shown by `FormError`. */
	onSubmit: (values: Values) => SubmitResult | Promise<SubmitResult>;
	children: ReactNode;
	className?: string;
};

// biome-ignore lint/suspicious/noConfusingVoidType: handlers may return nothing
type SubmitResult = void | string;

const SubmitErrorContext = createContext<string | null>(null);

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

function issueMessages(errors: unknown[]): string[] {
	return errors.flatMap((e) => {
		if (!e) return [];
		if (typeof e === "string") return [e];
		const message = (e as { message?: unknown }).message;
		return typeof message === "string" ? [message] : [];
	});
}

/**
 * Declare a form once per Zod schema (at module scope). Returns typed form
 * components whose `name` props are checked against the schema.
 */
export function createForm<S extends z.ZodObject>(schema: S) {
	type Values = z.infer<S>;

	function Form({
		defaultValues,
		onSubmit,
		children,
		className,
	}: FormProps<Values>) {
		const [submitError, setSubmitError] = useState<string | null>(null);
		const form = useAppForm({
			defaultValues,
			validators: { onChange: schema as never },
			onSubmit: async ({ value }) => {
				setSubmitError(null);
				try {
					const result = await onSubmit(value as Values);
					if (typeof result === "string") setSubmitError(result);
				} catch (error) {
					setSubmitError(errorMessage(error));
				}
			},
		});

		return (
			<form.AppForm>
				<SubmitErrorContext.Provider value={submitError}>
					<form
						noValidate
						className={className ?? "flex flex-col gap-4"}
						onSubmit={(e: FormEvent) => {
							e.preventDefault();
							e.stopPropagation();
							void form.handleSubmit();
						}}
					>
						{children}
					</form>
				</SubmitErrorContext.Provider>
			</form.AppForm>
		);
	}

	function FormInput({
		name,
		label,
		description,
		type = "text",
		placeholder,
		autoComplete,
	}: FormInputProps<Values>) {
		const [revealed, setRevealed] = useState(false);

		return (
			<BoundField<string> name={name}>
				{(field, messages) => {
					const invalid = messages.length > 0;
					const isPassword = type === "password";
					return (
						<TextField
							name={name}
							fullWidth
							isInvalid={invalid}
							value={String(field.state.value ?? "")}
							onChange={field.handleChange}
							onBlur={field.handleBlur}
							type={isPassword && revealed ? "text" : type}
						>
							<Label>{label}</Label>
							<div className="relative flex">
								<Input
									className={
										isPassword ? "min-w-0 flex-1 pr-12" : "min-w-0 flex-1"
									}
									placeholder={placeholder}
									autoComplete={autoComplete}
								/>
								{isPassword && (
									<Button
										variant="ghost"
										size="sm"
										isIconOnly
										className="absolute end-1 top-1/2 z-10 -translate-y-1/2 text-muted"
										aria-label={revealed ? "Hide password" : "Show password"}
										onPress={() => setRevealed((r) => !r)}
									>
										{revealed ? <EyeSlash /> : <Eye />}
									</Button>
								)}
							</div>
							{description && <Description>{description}</Description>}
							{invalid && <FieldError>{messages.join(" ")}</FieldError>}
						</TextField>
					);
				}}
			</BoundField>
		);
	}

	function FormTextarea({
		name,
		label,
		description,
		placeholder,
		rows,
		maxLength,
	}: FormTextareaProps<Values>) {
		return (
			<BoundField<string> name={name}>
				{(field, messages) => {
					const invalid = messages.length > 0;
					const value = String(field.state.value ?? "");
					return (
						<TextField
							name={name}
							fullWidth
							isInvalid={invalid}
							value={value}
							onChange={field.handleChange}
							onBlur={field.handleBlur}
						>
							<Label>{label}</Label>
							<TextArea
								placeholder={placeholder}
								rows={rows}
								maxLength={maxLength}
							/>
							{maxLength !== undefined && (
								<span className="self-end text-xs text-muted">
									{value.length}/{maxLength}
								</span>
							)}
							{description && <Description>{description}</Description>}
							{invalid && <FieldError>{messages.join(" ")}</FieldError>}
						</TextField>
					);
				}}
			</BoundField>
		);
	}

	function FormSelect({
		name,
		label,
		description,
		options,
		placeholder,
	}: FormSelectProps<Values>) {
		return (
			<BoundField<string> name={name}>
				{(field, messages) => {
					const invalid = messages.length > 0;
					const value = String(field.state.value ?? "");
					return (
						<Select
							name={name}
							fullWidth
							placeholder={placeholder}
							isInvalid={invalid}
							value={value === "" ? null : value}
							onChange={(key) => {
								field.handleChange(key == null ? "" : String(key));
								field.handleBlur();
							}}
						>
							<Label>{label}</Label>
							<Select.Trigger>
								<Select.Value />
								<Select.Indicator />
							</Select.Trigger>
							{description && <Description>{description}</Description>}
							{invalid && <FieldError>{messages.join(" ")}</FieldError>}
							<Select.Popover>
								<ListBox>
									{options.map((o) => (
										<ListBox.Item
											key={o.value}
											id={o.value}
											textValue={o.label}
										>
											{o.label}
											<ListBox.ItemIndicator />
										</ListBox.Item>
									))}
								</ListBox>
							</Select.Popover>
						</Select>
					);
				}}
			</BoundField>
		);
	}

	function FormMultiSelect({
		name,
		label,
		description,
		options,
		placeholder,
	}: FormMultiSelectProps<Values>) {
		return (
			<BoundField<string[]> name={name}>
				{(field, messages) => {
					const invalid = messages.length > 0;
					const value = (field.state.value as string[] | undefined) ?? [];
					return (
						<Select
							name={name}
							fullWidth
							selectionMode="multiple"
							placeholder={placeholder}
							isInvalid={invalid}
							value={value}
							onChange={(keys) => {
								field.handleChange((keys as unknown[]).map(String));
								field.handleBlur();
							}}
						>
							<Label>{label}</Label>
							<Select.Trigger>
								<Select.Value />
								<Select.Indicator />
							</Select.Trigger>
							{description && <Description>{description}</Description>}
							{invalid && <FieldError>{messages.join(" ")}</FieldError>}
							<Select.Popover>
								<ListBox selectionMode="multiple">
									{options.map((o) => (
										<ListBox.Item
											key={o.value}
											id={o.value}
											textValue={o.label}
										>
											{o.label}
											<ListBox.ItemIndicator />
										</ListBox.Item>
									))}
								</ListBox>
							</Select.Popover>
						</Select>
					);
				}}
			</BoundField>
		);
	}

	function FormCheckbox({
		name,
		description,
		children,
	}: FormCheckboxProps<Values>) {
		return (
			<BoundField<boolean> name={name}>
				{(field, messages) => {
					const invalid = messages.length > 0;
					return (
						<div className="flex flex-col gap-1">
							<Checkbox
								name={name}
								isInvalid={invalid}
								isSelected={Boolean(field.state.value)}
								onChange={(checked) => {
									field.handleChange(checked);
									field.handleBlur();
								}}
							>
								<Checkbox.Control>
									<Checkbox.Indicator />
								</Checkbox.Control>
								<Checkbox.Content>{children}</Checkbox.Content>
							</Checkbox>
							{description && (
								<p className="text-sm text-muted">{description}</p>
							)}
							{invalid && (
								<p role="alert" className="text-sm text-danger">
									{messages.join(" ")}
								</p>
							)}
						</div>
					);
				}}
			</BoundField>
		);
	}

	function FormSubmit({
		children,
		className,
		variant,
	}: Pick<ButtonProps, "className" | "variant"> & { children: ReactNode }) {
		const form = useFormContext();
		return (
			<form.Subscribe
				selector={(s) => ({
					isSubmitting: s.isSubmitting,
					invalid: s.submissionAttempts > 0 && !s.canSubmit && !s.isSubmitting,
				})}
			>
				{({ isSubmitting, invalid }) => (
					<Button
						type="submit"
						className={className}
						variant={variant}
						isPending={isSubmitting}
						isDisabled={invalid}
					>
						{isSubmitting && <Spinner color="current" size="sm" />}
						{children}
					</Button>
				)}
			</form.Subscribe>
		);
	}

	function FormError() {
		const error = useContext(SubmitErrorContext);
		if (!error) return null;
		return (
			<p role="alert" className="text-sm text-danger">
				{error}
			</p>
		);
	}

	return {
		Form,
		FormInput,
		FormTextarea,
		FormSelect,
		FormMultiSelect,
		FormCheckbox,
		FormSubmit,
		FormError,
	};
}
