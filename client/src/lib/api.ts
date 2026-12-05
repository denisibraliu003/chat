import { hcWithType } from "server/client";
import { SERVER_URL } from "~/lib/auth/auth-client";

export const api = hcWithType(SERVER_URL);
