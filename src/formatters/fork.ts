import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { actor, button, formatRepoStats, link, message, repoButton, repository, row, type FormatOptions } from "./shared";

export function formatFork(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  const fork = payload.forkee;
  return message([
    row(`🍴 <b>${strings.forked}</b>`, repository(payload)),
    fork ? link(fork.full_name, fork.html_url) : `⚠️ <i>${strings.missingFork}</i>`,
    row(actor(payload, options), formatRepoStats(payload.repository, options?.locale)),
  ], repoButton(payload, options), button(strings.viewFork, fork?.html_url));
}
