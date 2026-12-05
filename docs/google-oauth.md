# Google OAuth setup

Google is the only social provider (Better Auth, account linking off). Create an OAuth client once per environment.

1. In Google Cloud Console, open **APIs & Services → OAuth consent screen** and configure it (External, scopes `openid`, `email`, `profile`).
2. Open **Credentials → Create credentials → OAuth client ID**, type **Web application**.
3. **Authorised JavaScript origins**: the client origin (`CLIENT_URL`, e.g. `http://localhost:5173`).
4. **Authorised redirect URIs**: `<API origin>/api/auth/callback/google` (`BETTER_AUTH_URL`, e.g. `http://localhost:3000/api/auth/callback/google`).
5. Copy the client ID and secret into `server/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## Manual smoke test

- New Google user: `/sign-up` → **Continue with Google** → lands on `/` signed in.
- Returning Google user: sign out, `/sign-in` → **Continue with Google** → lands on `/`.
- Email already registered with a password: **Continue with Google** returns to `/sign-in?error=account_not_linked` with "This email already uses password sign-in…".
- Cancel on Google's consent screen: returns to `/sign-in` with the generic message.
