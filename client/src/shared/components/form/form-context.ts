import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { createContext } from "react";

const contexts = createFormHookContexts();

export const { useFormContext } = contexts;

export const { useAppForm } = createFormHook({
  fieldContext: contexts.fieldContext,
  formContext: contexts.formContext,
  fieldComponents: {},
  formComponents: {},
});

/** Message from the last failed submit; rendered by `FormError`. */
export const SubmitErrorContext = createContext<string | null>(null);
