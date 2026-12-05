import { type FormEvent, type ReactNode, useState } from "react";
import type { z } from "zod";

import {
  SubmitErrorContext,
  useAppForm,
} from "~/shared/components/form/form-context";

type SubmitResult = void | string;

export type FormProps<Values> = {
  schema: z.ZodObject;
  defaultValues: Values;
  /** May return an error message or throw; either is shown by `FormError`. */
  onSubmit: (values: Values) => SubmitResult | Promise<SubmitResult>;
  children: ReactNode;
  className?: string;
};

export function Form<Values>({
  schema,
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
        setSubmitError(error instanceof Error ? error.message : String(error));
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
