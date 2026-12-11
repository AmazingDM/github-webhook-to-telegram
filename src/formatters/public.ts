import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatLinkField, formatLocale, formatMissing, formatRepoStats, type FormatOptions } from "./shared";

export function formatPublicEvent(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  if (!payload.repository) {
    return formatMissing(strings.missingRepositoryData, locale);
  }

  return [
    formatLinkField(strings.repository, payload.repository.html_url, payload.repository.full_name),
    formatRepoStats(payload.repository, locale),
  ].join("\n");
}
