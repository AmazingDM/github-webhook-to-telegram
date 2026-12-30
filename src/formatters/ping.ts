import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { actor, message, repository, row, type FormatOptions } from "./shared";

export function formatPing(payload: GitHubPayload, options?: FormatOptions) {
  return message([
    `✅ <b>${getUiStrings(options?.locale).ping}</b>`,
    row(repository(payload), actor(payload, options)),
  ]);
}
