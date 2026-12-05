import {
	Description,
	FieldError,
	Label,
	TextArea,
	TextField,
} from "@heroui/react";
import { BoundField } from "./BoundField";
import type { StringKeys } from "./types";

type FormTextareaProps<Values> = {
	name: StringKeys<Values>;
	label: string;
	description?: string;
	placeholder?: string;
	rows?: number;
	maxLength?: number;
};

export function FormTextarea<Values>({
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
