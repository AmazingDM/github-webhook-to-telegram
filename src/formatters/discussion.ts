import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatField, formatLinkField, formatLocale, formatMissing, type FormatOptions } from "./shared";

export function formatDiscussion(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const discussion = payload.discussion;
  if (!discussion) {
    return formatMissing(strings.missingDiscussionData, locale);
  }

  return [
    formatField(strings.id, `#${discussion.number}`),
    formatLinkField(strings.title, discussion.html_url, discussion.title),
  ].join("\n");
}
