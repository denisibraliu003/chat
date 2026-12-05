import { If } from "@commonkit/conditional";
import { getRouteApi } from "@tanstack/react-router";

import { useEnterApp } from "~/modules/auth/hooks/use-enter-app";
import { authErrorMessage } from "~/modules/auth/utils/auth-errors";
import { signInSchema } from "~/modules/auth/utils/schemas";
import { createForm } from "~/shared/components/form/create-form";
import { authClient } from "~/shared/lib/auth/auth-client";

const route = getRouteApi("/sign-in");

const { Form, FormInput, FormSubmit, FormError } = createForm(signInSchema);

export function SignInForm() {
  const enterApp = useEnterApp();
  const { error: oauthError } = route.useSearch();

  return (
    <Form
      className="flex flex-col gap-2"
      defaultValues={{ email: "", password: "" }}
      onSubmit={async (values) => {
        const { error } = await authClient.signIn.email(values);
        if (error) return authErrorMessage(error);
        await enterApp();
      }}
    >
      <FormError />
      <If condition={Boolean(oauthError)}>
        <p role="alert" className="text-sm text-danger">
          {authErrorMessage(oauthError)}
        </p>
      </If>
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
        autoComplete="current-password"
      />
      <FormSubmit
        variant="tertiary"
        className="h-11 w-full rounded-full border border-border font-medium md:h-10"
      >
        Sign in with email
      </FormSubmit>
    </Form>
  );
}
