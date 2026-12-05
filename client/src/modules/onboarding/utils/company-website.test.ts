import { describe, expect, test } from "vitest";

import { companyWebsiteSchema } from "./company-website";

describe("companyWebsiteSchema", () => {
  test.each([
    "",
    "   ",
    "example.com",
    "  www.example.com/contact  ",
    "https://example.com",
    "http://example.com:8080/about",
  ])("accepts %j", (input) => {
    expect(companyWebsiteSchema.safeParse(input).success).toBe(true);
  });

  test.each([
    "company",
    "https://",
    "https:///example.com",
    "example..com",
    "hello@example.com",
    "ftp://example.com",
    "https://me:secret@example.com",
    "example.com/my page",
  ])("rejects %j", (input) => {
    expect(companyWebsiteSchema.safeParse(input).success).toBe(false);
  });
});
