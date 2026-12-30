import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { activity, type FormatOptions } from "./shared";

export function formatIssues(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  return activity(payload, options, {
    label: "🐞 Issue",
    item: payload.issue,
    missing: strings.missingIssue,
    view: strings.viewIssue,
  });
}
