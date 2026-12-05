import { describe, expect, test } from "vitest";

import {
  companyWebsiteSchema,
  normalizeCompanyWebsite,
} from "./company-website";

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

describe("normalizeCompanyWebsite", () => {
  test.each([
    ["", null],
    ["example.com", "https://example.com"],
    ["Example.COM/", "https://example.com"],
    ["www.Example.com/Contact?ref=A", "https://www.example.com/Contact?ref=A"],
    ["HTTP://Example.com:8080/about", "http://example.com:8080/about"],
    ["https://example.com/#top", "https://example.com/#top"],
  ])("%j becomes %j", (input, expected) => {
    expect(normalizeCompanyWebsite(input)).toBe(expected);
  });
});
