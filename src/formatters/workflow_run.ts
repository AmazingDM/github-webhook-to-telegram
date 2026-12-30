import type { GitHubPayload, Locale } from "../types";
import { getUiStrings } from "../i18n";
import { actor, button, code, link, message, repository, row, summary, type FormatOptions } from "./shared";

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

export function formatWorkflowRun(payload: GitHubPayload, options?: FormatOptions) {
  const run = payload.workflow_run;
  if (run?.status !== "completed") return null;
  const result = run.conclusion;
  if (result !== "success" && result !== "failure" && result !== "cancelled") return null;

  const locale = options?.locale ?? "en";
  const strings = getUiStrings(locale);
  const icon = { success: "✅", failure: "❌", cancelled: "⏹️" }[result];
  const number = run.run_number == null ? "" : ` #${run.run_number}`;
  const name = link((run.name || strings.workflow) + number, run.html_url);
  const repoUrl = payload.repository?.html_url;
  const sha = run.head_sha
    ? link(run.head_sha.slice(0, 7), repoUrl ? `${repoUrl}/commit/${run.head_sha}` : undefined)
    : "";
  const event = run.event === "push" ? strings.push : summary(run.event ?? "");
  return message([
    `${icon} <b>${name} ${strings[result]}</b>`,
    row(repository(payload), code(run.head_branch)),
    row(sha, actor(payload, options), event, formatDuration(locale, run.created_at, run.updated_at)),
  ], button(result === "failure" ? strings.viewLogs : strings.viewRun, run.html_url));
}
