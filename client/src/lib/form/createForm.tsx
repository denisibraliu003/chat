// biome-ignore-all lint/correctness/noComponentHookFactories: createForm is a module-scope factory by design
import {
	Button,
	Description,
	FieldError,
	Input,
	Label,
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
		const form = useFormContext();
		const [revealed, setRevealed] = useState(false);
		// The kit types `name` itself; TanStack's deep field typing is bypassed here.
		const AnyField = form.Field as unknown as (props: {
			name: string;
			children: (field: {
				state: {
					value: unknown;
					meta: { isBlurred: boolean; errors: unknown[] };
				};
				handleChange: (v: string) => void;
				handleBlur: () => void;
			}) => ReactNode;
		}) => ReactNode;

		return (
			<AnyField name={name}>
				{(field) => {
					const attempted = form.state.submissionAttempts > 0;
					const messages =
						field.state.meta.isBlurred || attempted
							? issueMessages(field.state.meta.errors)
							: [];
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
							<div className="flex items-center gap-2">
								<Input
									className="flex-1"
									placeholder={placeholder}
									autoComplete={autoComplete}
								/>
								{isPassword && (
									<Button
										variant="secondary"
										size="sm"
										aria-label={revealed ? "Hide password" : "Show password"}
										onPress={() => setRevealed((r) => !r)}
									>
										{revealed ? "Hide" : "Show"}
									</Button>
								)}
							</div>
							{description && <Description>{description}</Description>}
							{invalid && <FieldError>{messages.join(" ")}</FieldError>}
						</TextField>
					);
				}}
			</AnyField>
		);
	}

	function FormSubmit({ children }: { children: ReactNode }) {
		const form = useFormContext();
		return (
			<form.Subscribe
				selector={(s) => ({
					isSubmitting: s.isSubmitting,
					invalid: s.submissionAttempts > 0 && !s.canSubmit,
				})}
			>
				{({ isSubmitting, invalid }) => (
					<Button
						type="submit"
						isPending={isSubmitting}
						isDisabled={isSubmitting || invalid}
					>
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

	return { Form, FormInput, FormSubmit, FormError };
}
