// Dependency-free so Playwright's config can import it without loading the app.
export const testConfig = {
  clientUrl: "http://localhost:5173",
  authSecret: "test-secret-test-secret-test-secret-1234",
  authBaseUrl: "http://localhost:3000",
  googleClientId: "test-google-client-id",
  googleClientSecret: "test-google-client-secret",
};
