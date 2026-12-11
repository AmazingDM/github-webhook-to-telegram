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
import { formatWorkflowRun, getWorkflowRunMeta, isNotifiableWorkflowRun } from "./workflow_run";
import { EVENT_META, normalizeFormatLocale } from "../i18n";
import type { GitHubPayload } from "../types";
import { buildMessage, escapeHtml, formatRef, type FormatOptions, type Formatter } from "./shared";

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
): string | null {
  const formatter = EVENT_FORMATTERS[event];
  if (!formatter) {
    return null;
  }

  const locale = normalizeFormatLocale(options?.locale);
  const showAuthor = options?.showAuthor !== false;

  if (event === "workflow_run") {
    if (!isNotifiableWorkflowRun(payload)) {
      return null;
    }

    return buildMessage({
      payload,
      details: formatter(payload, { showAuthor, locale }),
      showAuthor,
      locale,
      ...getWorkflowRunMeta(payload, locale),
    });
  }

  const meta = EVENT_META[locale][event];
  if (!meta) {
    return null;
  }

  return buildMessage({
    payload,
    details: formatter(payload, { showAuthor, locale }),
    showAuthor,
    locale,
    ...meta,
  });
}

export function getSupportedEvents(): string[] {
  return Object.keys(EVENT_FORMATTERS);
}

export { escapeHtml, formatRef };
