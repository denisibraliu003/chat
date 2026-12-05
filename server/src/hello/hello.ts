import { Hono } from "hono";
import type { ApiResponse } from "shared";

export default new Hono().get("/", (c) => {
	const data: ApiResponse = {
		message: "Hello BHVR!",
		success: true,
	};

	return c.json(data, { status: 200 });
});
