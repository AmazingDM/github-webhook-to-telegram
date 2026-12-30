import { formatCreate } from "./create";
import { formatDelete } from "./delete";
import { formatDiscussion } from "./discussion";
import { formatFork } from "./fork";
import { formatIssues } from "./issues";
import { formatPing } from "./ping";
import { formatPublicEvent } from "./public";
import { formatPullRequest } from "./pull_request";
import { formatPush } from "./push";
import { formatStar } from "./star";
import { formatWorkflowRun } from "./workflow_run";
import type { TelegramMessage } from "../telegram";
import type { GitHubPayload } from "../types";
import { escapeHtml, formatRef, type FormatOptions, type Formatter } from "./shared";

const EVENT_FORMATTERS: Record<string, Formatter> = {
  create: formatCreate,
  delete: formatDelete,
  discussion: formatDiscussion,
  fork: formatFork,
  issues: formatIssues,
  ping: formatPing,
  public: formatPublicEvent,
  pull_request: formatPullRequest,
  push: formatPush,
  star: formatStar,
  workflow_run: formatWorkflowRun,
};

/**
 * Convert a GitHub webhook payload into a Telegram HTML message.
 */
export function formatGitHubWebhook(
  event: string,
  payload: GitHubPayload,
  options?: FormatOptions,
): TelegramMessage | null {
  return Object.hasOwn(EVENT_FORMATTERS, event)
    ? EVENT_FORMATTERS[event](payload, options)
    : null;
}

export function getSupportedEvents(): string[] {
  return Object.keys(EVENT_FORMATTERS);
}

export { escapeHtml, formatRef };
