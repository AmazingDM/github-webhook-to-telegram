import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { activity, type FormatOptions } from "./shared";

export function formatDiscussion(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  return activity(payload, options, {
    label: `💬 ${strings.discussion}`,
    item: payload.discussion,
    missing: strings.missingDiscussion,
    view: strings.viewDiscussion,
  });
}
