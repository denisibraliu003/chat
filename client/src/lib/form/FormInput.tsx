import { Eye, EyeSlash } from "@gravity-ui/icons";
import {
	Button,
	Description,
	FieldError,
	Input,
	Label,
	TextField,
} from "@heroui/react";
import { useState } from "react";
import { BoundField } from "./BoundField";
import type { StringKeys } from "./types";

type FormInputProps<Values> = {
	name: StringKeys<Values>;
	label: string;
	description?: string;
	type?: "text" | "email" | "password";
	placeholder?: string;
	autoComplete?: string;
};

export function FormInput<Values>({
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
