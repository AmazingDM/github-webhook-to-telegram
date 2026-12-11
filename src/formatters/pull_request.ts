import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import {
  escapeHtml,
  formatField,
  formatLinkField,
  formatLocale,
  formatMissing,
  type FormatOptions,
} from "./shared";

export function formatPullRequest(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const pullRequest = payload.pull_request;
  if (!pullRequest) {
    return formatMissing(strings.missingPullRequestData, locale);
  }

  const lines = [formatField(strings.id, `#${payload.number ?? ""}`)];

  if (options?.showAuthor !== false) {
    lines.push(formatField(strings.author, `<code>${escapeHtml(pullRequest.user.login)}</code>`));
  }

  lines.push(formatLinkField(strings.title, pullRequest.html_url, pullRequest.title));
  return lines.join("\n");
}
