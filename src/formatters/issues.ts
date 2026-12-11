import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatField, formatLinkField, formatLocale, formatMissing, type FormatOptions } from "./shared";

export function formatIssues(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const issue = payload.issue;
  if (!issue) {
    return formatMissing(strings.missingIssueData, locale);
  }

  return [
    formatField(strings.id, `#${issue.number}`),
    formatLinkField(strings.title, issue.html_url, issue.title),
  ].join("\n");
}
