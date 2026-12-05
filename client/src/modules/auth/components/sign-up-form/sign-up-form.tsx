import { useEnterApp } from "~/modules/auth/hooks/use-enter-app";
import { authErrorMessage } from "~/modules/auth/utils/auth-errors";
import { signUpSchema } from "~/modules/auth/utils/schemas";
import { createForm } from "~/shared/components/form/create-form";
import { authClient } from "~/shared/lib/auth/auth-client";

const { Form, FormInput, FormSubmit, FormError } = createForm(signUpSchema);

export function SignUpForm() {
  const enterApp = useEnterApp();

  return (
    <Form
      className="flex flex-col gap-2"
      defaultValues={{ name: "", email: "", password: "" }}
      onSubmit={async (values) => {
        const { error } = await authClient.signUp.email(values);
        if (error) return authErrorMessage(error);
        await enterApp();
      }}
    >
      <FormError />
      <FormInput
        name="name"
        label="Name"
        placeholder="Name"
        autoComplete="name"
      />
      <FormInput
        name="email"
        label="Email"
        placeholder="Email"
        type="email"
        autoComplete="email"
      />
      <FormInput
        name="password"
        label="Password"
        placeholder="Password"
        type="password"
        autoComplete="new-password"
      />
      <FormSubmit
        variant="tertiary"
        className="h-11 w-full rounded-full border border-border font-medium md:h-10"
      >
        Create account
      </FormSubmit>
    </Form>
  );
}
