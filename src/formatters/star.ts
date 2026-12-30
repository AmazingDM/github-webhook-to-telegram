import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { actor, formatRepoStats, message, repoButton, repository, row, type FormatOptions } from "./shared";

export function formatStar(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  const title = payload.action === "deleted" ? strings.unstarred : strings.starred;
  return message([
    row(`⭐ <b>${title}</b>`, repository(payload)),
    row(actor(payload, options), formatRepoStats(payload.repository, options?.locale)),
  ], repoButton(payload, options));
}
