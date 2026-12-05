import * as path from "node:path";

import { required } from "../lib";
import { writePrMetadata } from "../pr-metadata";

const PRD_NUMBER = required("PRD_NUMBER");

await writePrMetadata(
  `write-prd-pr-#${PRD_NUMBER}`,
  path.join(import.meta.dirname, "prompt.md"),
  { PRD_NUMBER, PRD_TITLE: required("PRD_TITLE"), BRANCH: required("BRANCH") },
);
