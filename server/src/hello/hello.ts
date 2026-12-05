import { Hono } from "hono";
import type { ApiResponse } from "shared";
import type { Auth } from "../auth/auth";
import { type AuthVariables, requireAuth } from "../auth/requireAuth";

export default function hello(auth: Auth) {
	return new Hono<{ Variables: AuthVariables }>()
		.use(requireAuth(auth))
		.get("/", (c) => {
			const data: ApiResponse = {
				message: `Hello ${c.get("user").name}!`,
				success: true,
			};
			return c.json(data, { status: 200 });
		});
}
