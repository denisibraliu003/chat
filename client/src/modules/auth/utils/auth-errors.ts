const GENERIC = "Something went wrong. Please try again.";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
  ACCOUNT_NOT_LINKED:
    "This email already uses password sign-in. Sign in with your email and password.",
};

/** Turns a Better Auth error (or bare code) into user-facing copy. */
export function authErrorMessage(
  error: { code?: string | null } | string | null | undefined,
): string {
  const code = typeof error === "string" ? error : error?.code;
  if (!code) return GENERIC;
  return MESSAGES[code.toUpperCase()] ?? GENERIC;
}
