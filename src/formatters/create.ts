import type { GitHubPayload } from "../types";
import { actionLabel, getUiStrings } from "../i18n";
import { actor, button, code, message, repoButton, repository, row, type FormatOptions } from "./shared";

export function formatReference(payload: GitHubPayload, options: FormatOptions | undefined, created: boolean) {
  const strings = getUiStrings(options?.locale);
  const type = payload.ref_type;
  const kind = type === "branch" || type === "tag" || type === "repository" ? strings[type] : strings.ref;
  const action = actionLabel(created ? "created" : "deleted", options?.locale);
  const title = options?.locale === "zh" ? kind + action : `${kind} ${action}`;
  const view = type === "branch" ? strings.viewBranch : type === "tag" ? strings.viewTag : strings.viewRef;
  const repo = payload.repository?.html_url;
  const tree = created && repo && payload.ref
    ? `${repo}/tree/${payload.ref.split("/").map(encodeURIComponent).join("/")}` : undefined;
  return message([
    row(`${created ? "🌱" : "🗑️"} <b>${title}</b>`, repository(payload)),
    row(code(payload.ref), actor(payload, options)),
  ], button(view, tree) ?? repoButton(payload, options));
}

export function formatCreate(payload: GitHubPayload, options?: FormatOptions) {
  return formatReference(payload, options, true);
}
