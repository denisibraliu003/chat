import { z } from "zod";

const webUrl = z.httpUrl();
const scheme = /^(https?):\/\//i;

export const companyWebsiteError =
  "Enter a valid website, such as example.com.";

/** An optional website: empty, or a host with an optional http(s) scheme and path. */
export const companyWebsiteSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (value === "") return true;

    const address = value.replace(scheme, "");
    const [host = ""] = address.split(/[/?#]/, 1);
    return (
      host !== "" &&
      !host.includes("@") &&
      !/[\s\\]/.test(address) &&
      webUrl.safeParse(`https://${address}`).success
    );
  }, companyWebsiteError);

/**
 * Canonical form of a value `companyWebsiteSchema` accepted: `null` when empty,
 * otherwise a lowercase scheme (default `https`) and host with the path kept
 * and a bare trailing `/` dropped.
 */
export function normalizeCompanyWebsite(value: string): string | null {
  if (value === "") return null;

  const protocol = scheme.exec(value)?.[1]?.toLowerCase() ?? "https";
  const address = value.replace(scheme, "");
  const [host = ""] = address.split(/[/?#]/, 1);
  const rest = address.slice(host.length);
  return `${protocol}://${host.toLowerCase()}${rest === "/" ? "" : rest}`;
}
