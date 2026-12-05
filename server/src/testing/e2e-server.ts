import { createTestApp } from "./testApp";

// Entry for the e2e suite, run under Bun: the test app on in-memory PGlite.
const app = await createTestApp();

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
