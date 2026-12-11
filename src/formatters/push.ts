import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { escapeHtml, formatField, formatLocale, formatRef, type FormatOptions } from "./shared";

export function formatPush(payload: GitHubPayload, options?: FormatOptions): string {
  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const commits = payload.commits ?? [];
  const lines = [formatField(strings.branch, `<code>${escapeHtml(formatRef(payload.ref))}</code>`)];

  if (commits.length === 0) {
    lines.push(`📝 <i>${strings.noCommitSummary}</i>`);
    return lines.join("\n");
  }

  lines.push(`<b>${strings.commits}</b> · ${commits.length}`);

  for (const commit of commits) {
    lines.push(
      `• <a href="${commit.url}"><code>${escapeHtml(
        commit.id.slice(0, 7),
      )}</code></a> ${escapeHtml(commit.message)}`,
    );
    if (options?.showAuthor !== false) {
      const author = commit.author.username ?? commit.author.name ?? "unknown";
      const authorLabel = locale === "zh" ? `${strings.author}：` : `${strings.author}:`;
      lines.push(`  └ ${authorLabel} <code>${escapeHtml(author)}</code>`);
    }
  }

  return lines.join("\n");
}
