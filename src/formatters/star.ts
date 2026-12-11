import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatLocale, formatMissing, formatRepoStats, type FormatOptions } from "./shared";

export function formatStar(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  if (!payload.repository) {
    return formatMissing(strings.missingRepositoryData, locale);
  }

  return formatRepoStats(payload.repository, locale);
}
