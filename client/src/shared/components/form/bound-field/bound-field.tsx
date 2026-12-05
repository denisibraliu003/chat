import type { ReactNode } from "react";

import { useFormContext } from "~/shared/components/form/form-context";

type AnyFieldApi<T> = {
  state: {
    value: unknown;
    meta: { isBlurred: boolean; errors: unknown[] };
  };
  handleChange: (v: T) => void;
  handleBlur: () => void;
};

function issueMessages(errors: unknown[]): string[] {
  return errors.flatMap((e) => {
    if (!e) return [];
    if (typeof e === "string") return [e];
    return typeof e === "object" &&
      "message" in e &&
      typeof e.message === "string"
      ? [e.message]
      : [];
  });
}

/**
 * Binds a named field and computes the messages to display: errors appear
 * after blur or a submit attempt. The kit types `name` itself; TanStack's deep
 * field typing is bypassed here.
 */
export function BoundField<T>({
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
