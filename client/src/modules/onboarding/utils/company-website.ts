import { z } from "zod";

const webUrl = z.httpUrl();

export const companyWebsiteError =
  "Enter a valid website, such as example.com.";

export const companyWebsiteSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (value === "") return true;

    const address = value.replace(/^https?:\/\//i, "");
    const [host] = address.split(/[/?#]/, 1);
    return (
      Boolean(host) &&
      !host.includes("@") &&
      !/[\s\\]/.test(address) &&
      webUrl.safeParse(`https://${address}`).success
    );
  }, companyWebsiteError);
