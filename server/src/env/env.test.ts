import { describe, expect, test } from "bun:test";
import { parseEnv } from "./env";

describe("parseEnv", () => {
	test("parses valid env with default port", () => {
		expect(parseEnv({ CLIENT_URL: "http://localhost:5173" })).toEqual({
			CLIENT_URL: "http://localhost:5173",
			PORT: 3000,
		});
	});

	test("fails with a clear message on missing key", () => {
		expect(() => parseEnv({})).toThrow(/CLIENT_URL/);
	});

	test("fails on invalid key", () => {
		expect(() => parseEnv({ CLIENT_URL: "nope" })).toThrow(/CLIENT_URL/);
	});
});
