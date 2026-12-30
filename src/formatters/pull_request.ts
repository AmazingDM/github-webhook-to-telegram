import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { activity, button, code, row, type FormatOptions } from "./shared";

export function formatPullRequest(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  const pr = payload.pull_request;
  const merged = payload.action === "closed" && pr?.merged;
  const author = options?.showAuthor !== false && pr && pr.user.login !== payload.sender.login
    ? `${strings.author} ${code(pr.user.login)}` : "";
  const branches = pr?.head?.ref && pr.base?.ref
    ? `${code(pr.head.ref)} → ${code(pr.base.ref)}` : "";
  const repoUrl = payload.repository?.html_url;
  const secondary = merged && pr.merge_commit_sha && repoUrl
    ? button(strings.viewMerge, `${repoUrl}/commit/${pr.merge_commit_sha}`)
    : pr?.html_url ? button(strings.viewDiff, `${pr.html_url}/files`) : undefined;

  return activity(payload, options, {
    label: "🔀 PR",
    item: pr && { number: payload.number, title: pr.title, html_url: pr.html_url },
    action: merged ? "merged" : payload.action,
    missing: strings.missingPR,
    view: strings.viewPR,
    extra: row(branches, author),
    secondButton: secondary,
  });
}
