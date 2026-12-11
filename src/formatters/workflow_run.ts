import type { GitHubPayload, Locale } from "../types";
import { EVENT_META, getUiStrings, normalizeFormatLocale, WORKFLOW_RUN_META, type EventMeta } from "../i18n";
import { escapeHtml, formatField, formatLinkField, formatLocale, type FormatOptions } from "./shared";

const NOTIFIABLE_CONCLUSIONS = new Set(["success", "failure", "cancelled"]);

export function isNotifiableWorkflowRun(payload: GitHubPayload): boolean {
  const run = payload.workflow_run;
  return run?.status === "completed" && run.conclusion != null && NOTIFIABLE_CONCLUSIONS.has(run.conclusion);
}

export function getWorkflowRunMeta(payload: GitHubPayload, locale: Locale): EventMeta {
  const resolvedLocale = normalizeFormatLocale(locale);
  const conclusion = payload.workflow_run?.conclusion;
  if (conclusion === "success" || conclusion === "failure" || conclusion === "cancelled") {
    return WORKFLOW_RUN_META[resolvedLocale][conclusion];
  }
  return EVENT_META[resolvedLocale].workflow_run ?? WORKFLOW_RUN_META[resolvedLocale].success;
}

function formatDuration(locale: Locale, createdAt?: string, updatedAt?: string): string | null {
  if (!createdAt || !updatedAt) {
    return null;
  }

  const start = Date.parse(createdAt);
  const end = Date.parse(updatedAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }

  const totalSeconds = Math.floor((end - start) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const units = locale === "zh" ? ["小时", "分", "秒"] : ["h", "m", "s"];
  const values = [hours, minutes, seconds];
  const parts: string[] = [];
  values.forEach((value, index) => {
    if (value > 0 || (index === 2 && hours === 0 && minutes === 0)) {
      parts.push(locale === "zh" ? `${value} ${units[index]}` : `${value}${units[index]}`);
    }
  });
  return parts.join(" ");
}

export function formatWorkflowRun(payload: GitHubPayload, options?: FormatOptions): string | null {
  if (!isNotifiableWorkflowRun(payload)) {
    return null;
  }

  const run = payload.workflow_run;
  if (!run) {
    return null;
  }

  const locale = formatLocale(options);
  const strings = getUiStrings(locale);
  const lines: string[] = [];

  lines.push(formatLinkField(strings.workflow, run.html_url, run.name ?? strings.workflow));

  const conclusion = run.conclusion ?? "";
  lines.push(formatField(strings.conclusion, escapeHtml(strings.conclusions[conclusion] ?? conclusion)));

  if (run.head_branch) {
    lines.push(formatField(strings.branch, `<code>${escapeHtml(run.head_branch)}</code>`));
  }

  if (run.head_sha) {
    const shortSha = run.head_sha.slice(0, 7);
    const commitHref = payload.repository?.html_url
      ? `${payload.repository.html_url}/commit/${run.head_sha}`
      : undefined;
    const commitValue = commitHref
      ? `<a href="${commitHref}"><code>${escapeHtml(shortSha)}</code></a>`
      : `<code>${escapeHtml(shortSha)}</code>`;
    lines.push(formatField(strings.commit, commitValue));
  }

  if (run.run_number != null) {
    lines.push(formatField(strings.run, `#${run.run_number}`));
  }

  if (run.event) {
    lines.push(formatField(strings.triggerEvent, `<code>${escapeHtml(run.event)}</code>`));
  }

  const duration = formatDuration(locale, run.created_at, run.updated_at);
  if (duration) {
    lines.push(formatField(strings.duration, escapeHtml(duration)));
  }

  return lines.join("\n");
}
