// biome-ignore-all lint/correctness/noComponentHookFactories: createForm is a module-scope factory by design
import type { z } from "zod";
import { Form, type FormProps } from "./Form";
import { FormCheckbox } from "./FormCheckbox";
import { FormError } from "./FormError";
import { FormInput } from "./FormInput";
import { FormMultiSelect } from "./FormMultiSelect";
import { FormSelect } from "./FormSelect";
import { FormSubmit } from "./FormSubmit";
import { FormTextarea } from "./FormTextarea";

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
