import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { formatLocale, type FormatOptions } from "./shared";

export function formatPing(_payload: GitHubPayload, options?: FormatOptions): string {
  return `✅ <i>${getUiStrings(formatLocale(options)).pingMessage}</i>`;
}
