import { actionLabel, getUiStrings } from "../i18n";
import type { TelegramButton, TelegramMessage } from "../telegram";
import type { GitHubPayload, Locale } from "../types";

export interface FormatOptions {
  showAuthor?: boolean;
  locale?: Locale;
}

export type Formatter = (payload: GitHubPayload, options?: FormatOptions) => TelegramMessage | null;

// Bound individual fields before escaping so truncation never splits an HTML entity or tag.
export function summary(value: string, max = 160): string {
  const text = value.trim().replace(/\s+/g, " ");
  const chars = Array.from(text.slice(0, max * 2));
  return escapeHtml(chars.length > max ? chars.slice(0, max - 1).join("") + "…" : text);
}

export function row(...parts: (string | undefined | null)[]): string {
  return parts.filter(Boolean).join(" · ");
}

export function message(lines: string[], ...buttons: (TelegramButton | undefined)[]): TelegramMessage {
  return {
    text: lines.filter(Boolean).join("\n"),
    buttons: buttons.filter((item): item is TelegramButton => !!item),
  };
}

export function button(text: string, url?: string): TelegramButton | undefined {
  return url ? { text, url } : undefined;
}

export function link(text: string, url?: string): string {
  const label = summary(text);
  return url ? `<a href="${escapeHtml(url)}">${label}</a>` : label;
}

export function code(text?: string, max = 160): string {
  return text ? `<code>${summary(text, max)}</code>` : "";
}

export function repository(payload: GitHubPayload): string {
  const repo = payload.repository;
  return repo ? link(repo.full_name, repo.html_url) : summary(payload.organization?.login ?? "unknown");
}

export function actor(payload: GitHubPayload, options?: FormatOptions): string {
  return options?.showAuthor === false ? "" : code(payload.sender.login);
}

export function repoButton(payload: GitHubPayload, options?: FormatOptions) {
  return button(getUiStrings(options?.locale).viewRepo, payload.repository?.html_url);
}

export function formatRepoStats(repo: GitHubPayload["repository"], locale?: Locale): string {
  const strings = getUiStrings(locale);
  if (!repo) return `⚠️ <i>${strings.missingRepo}</i>`;
  return `⭐ <b>${repo.stargazers_count}</b> ${strings.stars} · 🍴 <b>${repo.forks_count}</b> ${strings.forks}`;
}

interface Activity {
  label: string;
  item?: { number?: number; title: string; html_url: string };
  missing: string;
  view: string;
  action?: string;
  extra?: string;
  secondButton?: TelegramButton;
}

export function activity(payload: GitHubPayload, options: FormatOptions | undefined, info: Activity) {
  const { item, label, missing, view, extra, secondButton } = info;
  if (!item) return message([row(label, repository(payload)), `⚠️ <i>${missing}</i>`]);

  const number = item.number == null ? "" : " #" + item.number;
  const action = summary(actionLabel(info.action ?? payload.action, options?.locale));
  const heading = `<b>${label}${number}${action ? " " + action : ""}</b>`;
  return message([
    row(heading, repository(payload)),
    link(item.title, item.html_url),
    row(actor(payload, options), extra),
  ], button(view, item.html_url), secondButton);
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
