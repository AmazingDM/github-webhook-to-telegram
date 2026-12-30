import type { GitHubPayload } from "../types";
import { formatReference } from "./create";
import type { FormatOptions } from "./shared";

export function formatDelete(payload: GitHubPayload, options?: FormatOptions) {
  return formatReference(payload, options, false);
}
