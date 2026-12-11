import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { escapeHtml, formatField, formatLinkField, formatLocale, type FormatOptions } from "./shared";

export function formatCreate(payload: GitHubPayload, options?: FormatOptions): string {
  const strings = getUiStrings(formatLocale(options));
  return [
    formatField(strings.type, escapeHtml(payload.ref_type ?? strings.refFallback)),
    formatField(strings.name, `<code>${escapeHtml(payload.ref ?? "")}</code>`),
    formatLinkField(
      strings.link,
      payload.repository?.html_url ? `${payload.repository.html_url}/tree/${payload.ref ?? ""}` : undefined,
      payload.ref ?? strings.viewReference,
    ),
  ].join("\n");
}
