import { useContext } from "react";

import { SubmitErrorContext } from "~/shared/components/form/form-context";

export function FormError() {
  const error = useContext(SubmitErrorContext);
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-danger">
      {error}
    </p>
  );
}
