import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { actor, formatRepoStats, message, repoButton, repository, row, type FormatOptions } from "./shared";

export function formatPublicEvent(payload: GitHubPayload, options?: FormatOptions) {
  return message([
    row(`🌍 <b>${getUiStrings(options?.locale).public}</b>`, repository(payload)),
    row(actor(payload, options), formatRepoStats(payload.repository, options?.locale)),
  ], repoButton(payload, options));
}
