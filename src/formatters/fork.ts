import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatLinkField, formatLocale, formatMissing, formatRepoStats, type FormatOptions } from "./shared";

export function formatFork(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const forkee = payload.forkee;
  if (!forkee || !payload.repository) {
    return formatMissing(strings.missingForkData, locale);
  }

  return [
    formatLinkField(strings.newRepo, forkee.html_url, forkee.full_name),
    formatRepoStats(payload.repository, locale),
  ].join("\n");
}
