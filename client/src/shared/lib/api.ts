import { hcWithType } from "server/client";

import { SERVER_URL } from "~/shared/lib/auth/auth-client";

export const api = hcWithType(SERVER_URL);
