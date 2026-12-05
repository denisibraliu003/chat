import { AuthLayout } from "~/modules/auth/components/auth-layout/auth-layout";
import { GoogleButton } from "~/modules/auth/components/google-button/google-button";
import { SignInForm } from "~/modules/auth/components/sign-in-form/sign-in-form";

export function SignInPage() {
  return (
    <AuthLayout>
      <AuthLayout.Header>
        <AuthLayout.Title>Welcome back</AuthLayout.Title>
        <AuthLayout.Description>
          Sign in to your account.
        </AuthLayout.Description>
      </AuthLayout.Header>
      <AuthLayout.Body>
        <GoogleButton />
        <AuthLayout.Divider />
        <SignInForm />
      </AuthLayout.Body>
      <AuthLayout.Footer>
        Don't have an account?{" "}
        <AuthLayout.Link to="/sign-up">Sign up</AuthLayout.Link>
      </AuthLayout.Footer>
    </AuthLayout>
  );
}
