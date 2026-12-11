import { EVENT_META, getUiStrings, normalizeFormatLocale, type EventMeta } from "../i18n";
import type { GitHubPayload, Locale } from "../types";

export interface FormatOptions {
  showAuthor?: boolean;
  locale?: Locale;
}

export type Formatter = (payload: GitHubPayload, options?: FormatOptions) => string | null;

export type { EventMeta };

export { EVENT_META };

export function formatLocale(options?: FormatOptions): Locale {
  return normalizeFormatLocale(options?.locale);
}

export function buildMessage({
  icon,
  label,
  payload,
  details,
  showAuthor = true,
  locale,
}: EventMeta & { payload: GitHubPayload; details: string | null } & FormatOptions): string {
  const resolvedLocale = normalizeFormatLocale(locale);
  const strings = getUiStrings(resolvedLocale);
  const lines = [`${icon} <b>${label}</b>`, formatRepositoryLine(payload, resolvedLocale)];

  if (showAuthor) {
    lines.push(formatActorLine(payload, resolvedLocale));
  }

  if (payload.action) {
    lines.push(formatField(strings.action, `<code>${escapeHtml(payload.action)}</code>`));
  }

  if (details) {
    lines.push("", details);
  }

  return lines.join("\n");
}

export function formatRepositoryLine(payload: GitHubPayload, locale?: Locale): string {
  const strings = getUiStrings(normalizeFormatLocale(locale));
  if (payload.repository) {
    return formatLinkField(strings.repository, payload.repository.html_url, payload.repository.full_name);
  }

  return formatField(strings.target, escapeHtml(payload.organization?.login ?? "unknown"));
}

export function formatActorLine(payload: GitHubPayload, locale?: Locale): string {
  const strings = getUiStrings(normalizeFormatLocale(locale));
  return formatField(strings.actor, `<code>${escapeHtml(payload.sender.login)}</code>`);
}

export function formatRepoStats(repo: GitHubPayload["repository"], locale?: Locale): string {
  const strings = getUiStrings(normalizeFormatLocale(locale));
  if (!repo) {
    return formatMissing(strings.missingRepositoryData, locale);
  }

  return `⭐ <b>${repo.stargazers_count}</b> ${strings.stars} · 🍴 <b>${repo.forks_count}</b> ${strings.forks}`;
}

export function formatField(label: string, value: string): string {
  return `<b>${label}</b> · ${value}`;
}

export function formatLinkField(label: string, href: string | undefined, text: string): string {
  if (!href) {
    return formatField(label, escapeHtml(text));
  }

  return formatField(label, `<a href="${href}">${escapeHtml(text)}</a>`);
}

export function formatMissing(message: string, locale?: Locale): string {
  const punctuation = normalizeFormatLocale(locale) === "zh" ? "。" : ".";
  return `⚠️ <i>${escapeHtml(message)}${punctuation}</i>`;
}

export function formatRef(ref?: string): string {
  if (!ref) {
    return "";
  }

  return ref
    .replace(/^refs\/heads\//, "")
    .replace(/^refs\/tags\//, "")
    .replace(/^refs\//, "");
}

/**
 * Telegram uses HTML parse mode, so escape reserved characters once here.
 */
export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
