import { describe, expect, it } from "vitest";
import { formatIssues } from "../src/formatters/issues";
import { formatPullRequest } from "../src/formatters/pull_request";
import { formatPush } from "../src/formatters/push";

const sender = { login: "dash" };
const commit = {
  id: "abcdef123456",
  message: "Ship <release> & docs\n\nInternal details",
  url: "https://github.com/Codertocat/Hello-World/commit/abcdef1",
  author: { username: "octo" },
};

describe("formatter modules", () => {
  it("shows one shared author and only the first line of each commit", () => {
    const { text } = formatPush({ sender, commits: [commit, commit] });
    expect(text.match(/octo/g)).toHaveLength(1);
    expect(text).toContain("Ship &lt;release&gt; &amp; docs");
    expect(text).not.toContain("Internal details");
    expect(text).toContain("<blockquote>");
  });

  it("keeps distinct authors on their commits and hides every name when requested", () => {
    const payload = { sender, commits: [commit, { ...commit, author: { name: "Alice" } }] };
    const { text } = formatPush(payload);
    expect(text).toContain("docs · <code>Alice</code>");
    expect(text).toContain("docs · <code>octo</code>");
    expect(formatPush(payload, { showAuthor: false }).text).not.toMatch(/dash|octo|Alice/);
  });

  it("limits even folded messages and preserves whole Unicode characters and HTML entities", () => {
    const commits = Array.from({ length: 12 }, (_, i) => ({
      ...commit,
      id: String(i).padStart(7, "0"),
      message: "<" + "🚀".repeat(4100),
      author: { name: String(i) + "🎯".repeat(1000) },
    }));
    const { text } = formatPush({ sender, commits }, { locale: "zh" });
    expect(text).toContain("<blockquote expandable>");
    expect(text).toContain("12 次提交");
    expect(text).toContain("另有 2 次提交");
    expect(text).toContain("&lt;" + "🚀".repeat(98) + "…");
    expect(text).not.toContain("0000001");
    expect(text.indexOf("0000011")).toBeLessThan(text.indexOf("0000010"));
    expect(text.match(/<a href=/g)).toHaveLength(10);
    expect(text.length).toBeLessThan(4096);
    expect(new TextDecoder().decode(new TextEncoder().encode(text))).toBe(text);
  });

  it("distinguishes the PR author from the actor", () => {
    const { text } = formatPullRequest({
      sender, number: 42, action: "closed",
      pull_request: {
        html_url: "https://github.com/Codertocat/Hello-World/pull/42",
        title: "Improve docs",
        user: { login: "octo" },
      },
    });
    expect(text).toContain("PR #42 closed");
    expect(text).toContain("Author <code>octo</code>");
    expect(text).toContain("<code>dash</code>");
    expect(text).toContain("Improve docs");
  });

  it("keeps the warning but omits the button when issue details are missing", () => {
    const { text, buttons } = formatIssues({ sender });
    expect(text).toContain("⚠️ <i>Missing issue data.</i>");
    expect(buttons).toEqual([]);
  });
});
