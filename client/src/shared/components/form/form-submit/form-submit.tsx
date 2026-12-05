import { If } from "@commonkit/conditional";
import { Button, type ButtonProps, Spinner } from "@heroui/react";
import type { ReactNode } from "react";

import { useFormContext } from "~/shared/components/form/form-context";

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
          <If condition={isSubmitting}>
            <Spinner color="current" size="sm" />
          </If>
          {children}
        </Button>
      )}
    </form.Subscribe>
  );
}
