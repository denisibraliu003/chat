import * as path from "node:path";

import { required } from "../lib";
import { writePrMetadata } from "../pr-metadata";

const ISSUE_NUMBER = required("ISSUE_NUMBER");

await writePrMetadata(
  `write-pr-#${ISSUE_NUMBER}`,
  path.join(import.meta.dirname, "prompt.md"),
  {
    ISSUE_NUMBER,
    ISSUE_TITLE: required("ISSUE_TITLE"),
    BRANCH: required("BRANCH"),
  },
);
