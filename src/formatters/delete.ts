import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { escapeHtml, formatField, formatLocale, type FormatOptions } from "./shared";

export function formatDelete(payload: GitHubPayload, options?: FormatOptions): string {
  const strings = getUiStrings(formatLocale(options));
  return [
    formatField(strings.type, escapeHtml(payload.ref_type ?? strings.refFallback)),
    formatField(strings.name, `<code>${escapeHtml(payload.ref ?? "")}</code>`),
  ].join("\n");
}
