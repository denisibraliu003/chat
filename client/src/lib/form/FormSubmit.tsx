import { Button, type ButtonProps, Spinner } from "@heroui/react";
import type { ReactNode } from "react";
import { useFormContext } from "./formContext";

type FormSubmitProps = Pick<ButtonProps, "className" | "variant"> & {
	children: ReactNode;
};

export function FormSubmit({ children, className, variant }: FormSubmitProps) {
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
