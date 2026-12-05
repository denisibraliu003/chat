import { AuthLayout } from "~/modules/auth/components/auth-layout/auth-layout";
import { GoogleButton } from "~/modules/auth/components/google-button/google-button";
import { SignUpForm } from "~/modules/auth/components/sign-up-form/sign-up-form";

export function SignUpPage() {
  return (
    <AuthLayout>
      <AuthLayout.Header>
        <AuthLayout.Title>Create your account</AuthLayout.Title>
        <AuthLayout.Description>
          Get started with Unified Chat.
        </AuthLayout.Description>
      </AuthLayout.Header>
      <AuthLayout.Body>
        <GoogleButton />
        <AuthLayout.Divider />
        <SignUpForm />
      </AuthLayout.Body>
      <AuthLayout.Footer>
        Already have an account?{" "}
        <AuthLayout.Link to="/sign-in">Sign in</AuthLayout.Link>
      </AuthLayout.Footer>
    </AuthLayout>
  );
}
