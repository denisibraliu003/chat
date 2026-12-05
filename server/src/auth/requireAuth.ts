import { createMiddleware } from "hono/factory";
import type { Auth } from "./auth";

export type AuthSession = NonNullable<
	Awaited<ReturnType<Auth["api"]["getSession"]>>
>;

export type AuthVariables = {
	user: AuthSession["user"];
	session: AuthSession["session"];
};

export const requireAuth = (auth: Auth) =>
	createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
		const result = await auth.api.getSession({ headers: c.req.raw.headers });
		if (!result) return c.json({ message: "Unauthorized" }, 401);
		c.set("user", result.user);
		c.set("session", result.session);
		await next();
	});
