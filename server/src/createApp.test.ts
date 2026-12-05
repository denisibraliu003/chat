import { describe, expect, test } from "bun:test";
import { createApp } from "./createApp";

const clientUrl = "http://localhost:5173";
const app = createApp({ config: { clientUrl } });

describe("createApp", () => {
	test("GET /api/hello returns the hello payload", async () => {
		const res = await app.request("/api/hello");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ message: "Hello BHVR!", success: true });
	});

	test("/hello no longer exists", async () => {
		expect((await app.request("/hello")).status).toBe(404);
	});

	test("preflight from the client URL is allowed with credentials", async () => {
		const res = await app.request("/api/hello", {
			method: "OPTIONS",
			headers: { Origin: clientUrl, "Access-Control-Request-Method": "GET" },
		});
		expect(res.headers.get("Access-Control-Allow-Origin")).toBe(clientUrl);
		expect(res.headers.get("Access-Control-Allow-Credentials")).toBe("true");
	});

	test("preflight from another origin is not allowed", async () => {
		const res = await app.request("/api/hello", {
			method: "OPTIONS",
			headers: {
				Origin: "http://evil.example",
				"Access-Control-Request-Method": "GET",
			},
		});
		expect(res.headers.get("Access-Control-Allow-Origin")).not.toBe(
			"http://evil.example",
		);
	});
});
