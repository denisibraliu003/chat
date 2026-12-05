// biome-ignore-all lint/correctness/noComponentHookFactories: createForm is a module-scope factory by design
import type { z } from "zod";
import { Form, type FormProps } from "~/shared/components/form/form/form";
import { FormCheckbox } from "~/shared/components/form/form-checkbox/form-checkbox";
import { FormError } from "~/shared/components/form/form-error/form-error";
import { FormInput } from "~/shared/components/form/form-input/form-input";
import { FormMultiSelect } from "~/shared/components/form/form-multi-select/form-multi-select";
import { FormSelect } from "~/shared/components/form/form-select/form-select";
import { FormSubmit } from "~/shared/components/form/form-submit/form-submit";
import { FormTextarea } from "~/shared/components/form/form-textarea/form-textarea";

/**
 * Declare a form once per Zod schema (at module scope). Returns the form
 * components bound to the schema, with `name` props checked against it.
 */
export function createForm<S extends z.ZodObject>(schema: S) {
	type Values = z.infer<S>;

	function SchemaForm(props: Omit<FormProps<Values>, "schema">) {
		return <Form<Values> schema={schema} {...props} />;
	}

	return {
		Form: SchemaForm,
		FormInput: FormInput<Values>,
		FormTextarea: FormTextarea<Values>,
		FormSelect: FormSelect<Values>,
		FormMultiSelect: FormMultiSelect<Values>,
		FormCheckbox: FormCheckbox<Values>,
		FormSubmit,
		FormError,
	};
}
