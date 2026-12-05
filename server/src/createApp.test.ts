import { describe, expect, test } from "bun:test";
import { createTestApp, testConfig } from "./testing/testApp";

const clientUrl = testConfig.clientUrl;
const app = await createTestApp();

describe("createApp", () => {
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
