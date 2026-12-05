import { hcWithType } from "server/client";
import { SERVER_URL } from "./authClient";

export const api = hcWithType(SERVER_URL);
