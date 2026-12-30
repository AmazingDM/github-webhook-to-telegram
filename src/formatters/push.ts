import type { GitHubPayload } from "../types";
import { getUiStrings } from "../i18n";
import { actor, button, code, formatRef, link, message, repoButton, repository, row, summary, type FormatOptions } from "./shared";

const MAX_COMMITS = 10;

export function formatPush(payload: GitHubPayload, options?: FormatOptions) {
  const strings = getUiStrings(options?.locale);
  const zh = options?.locale === "zh";
  const commits = payload.commits ?? [];
  const ref = code(formatRef(payload.ref));
  const heading = row(`🚀 <b>${repository(payload)}</b>`, ref);
  const sender = actor(payload, options);
  if (!commits.length) {
    return message([heading, row(sender, strings.noCommits)], repoButton(payload, options));
  }

  const count = zh ? `${commits.length} 次提交` : `${commits.length} commit${commits.length === 1 ? "" : "s"}`;
  // Telegram counts folded text too. Bound both the entry count and each field.
  const recent = commits.slice(-MAX_COMMITS).reverse();
  const authors = recent.map(({ author }) => author?.username || author?.name || "");
  const sameAuthor = authors.every(name => name === authors[0]);
  const showAuthor = options?.showAuthor !== false;
  const authorNote = showAuthor && sameAuthor && authors[0] && authors[0] !== payload.sender.login
    ? `${strings.author} ${code(authors[0], 40)}` : "";
  const entries = recent.map((commit, i) => {
    const sha = link(commit.id.slice(0, 7), commit.url);
    const title = summary(commit.message.split(/[\r\n]/, 1)[0], 100);
    const author = showAuthor && !sameAuthor && authors[i] !== payload.sender.login ? code(authors[i], 40) : "";
    return row([sha, title].filter(Boolean).join(" "), author);
  });

  const expandable = recent.length > 3 ? " expandable" : "";
  const lines = [
    heading,
    row(sender ? `${sender} ${zh ? "推送" : "pushed"}` : strings.push, `<b>${count}</b>`, authorNote),
    `<blockquote${expandable}>${entries.join("\n")}</blockquote>`,
  ];
  const remaining = commits.length - recent.length;
  if (remaining) lines.push(zh ? `另有 ${remaining} 次提交` : `+${remaining} more`);

  const changes = button(strings.viewChanges, payload.compare);
  const single = commits.length === 1 ? button(strings.viewCommit, commits[0].url) : undefined;
  return message(lines, changes ?? single ?? repoButton(payload, options));
}
