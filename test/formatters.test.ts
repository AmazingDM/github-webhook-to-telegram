import { describe, expect, it } from "vitest";
import { escapeHtml, formatGitHubWebhook, formatRef, getSupportedEvents } from "../src/formatters";
import type { GitHubPayload } from "../src/types";

function buildWorkflowRunPayload(conclusion: string | null, status = "completed"): GitHubPayload {
  return {
    sender: { login: "dash" },
    action: status,
    repository: {
      full_name: "Codertocat/Hello-World",
      html_url: "https://github.com/Codertocat/Hello-World",
      stargazers_count: 1,
      forks_count: 2,
    },
    workflow_run: {
      name: "Cloudflare Worker Checks",
      status,
      conclusion,
      html_url: "https://github.com/Codertocat/Hello-World/actions/runs/123",
      head_branch: "main",
      head_sha: "abcdef1234567890",
      event: "push",
      run_number: 42,
      created_at: "2026-01-01T12:00:00Z",
      updated_at: "2026-01-01T12:02:30Z",
    },
  };
}

describe("formatters entrypoint", () => {
  it("returns the current supported event list", () => {
    expect(getSupportedEvents()).toEqual([
      "create",
      "delete",
      "discussion",
      "fork",
      "issues",
      "ping",
      "public",
      "pull_request",
      "push",
      "star",
      "workflow_run",
    ]);
  });

  it("escapes reserved HTML characters", () => {
    expect(escapeHtml("<tag> & \"quote\"")).toBe("&lt;tag&gt; &amp; &quot;quote&quot;");
  });

  it("normalizes git refs for display", () => {
    expect(formatRef("refs/heads/main")).toBe("main");
    expect(formatRef("refs/tags/v1.0.0")).toBe("v1.0.0");
  });

  const sender = { login: "dash" };
  const repository = buildWorkflowRunPayload("success").repository!;
  const repo = repository.html_url;
  const push = {
    sender, repository, ref: "refs/heads/main",
    compare: repo + "/compare/123...abc",
    commits: [{
      id: "abcdef123456", message: "Fix <bug>", url: repo + "/commit/abcdef1", author: { username: "dash" },
    }],
  };
  const pr = {
    sender, repository, number: 7, action: "opened",
    pull_request: {
      html_url: repo + "/pull/7", title: "Add feature", user: sender,
      head: { ref: "feature/foo" }, base: { ref: "main" },
    },
  };

  it("formats compact push summaries with clickable SHAs and a single actor", () => {
    const msg = formatGitHubWebhook("push", push)!;
    expect(msg.text).toBe([
      '🚀 <b><a href="' + repo + '">Codertocat/Hello-World</a></b> · <code>main</code>',
      "<code>dash</code> pushed · <b>1 commit</b>",
      '<blockquote><a href="' + repo + '/commit/abcdef1">abcdef1</a> Fix &lt;bug&gt;</blockquote>',
    ].join("\n"));
    expect(msg.buttons).toEqual([{ text: "View all changes", url: push.compare }]);
    const zh = formatGitHubWebhook("push", push, { locale: "zh" })!;
    expect(zh.text).toContain("<code>dash</code> 推送 · <b>1 次提交</b>");
    expect(zh.buttons?.[0].text).toBe("查看全部变更");
  });

  it("keeps empty push notifications actionable without an empty quote", () => {
    const msg = formatGitHubWebhook("push", { ...push, commits: [] })!;
    expect(msg.text).toContain("No commit details");
    expect(msg.text).not.toContain("<blockquote");
    expect(msg.buttons).toEqual([{ text: "View repository", url: repo }]);
  });

  it("hides the sender and authors without hiding titles or branches", () => {
    const options = { showAuthor: false };
    const pushText = formatGitHubWebhook("push", push, options)!.text;
    const prText = formatGitHubWebhook("pull_request", pr, options)!.text;
    expect(pushText).toContain("Fix &lt;bug&gt;");
    expect(prText).toContain("Add feature");
    expect(prText).toContain("feature/foo");
    expect(pushText + prText).not.toMatch(/Actor|Author|dash/);
  });

  it("links the PR title and deduplicates the author", () => {
    const msg = formatGitHubWebhook("pull_request", pr)!;
    expect(msg.text).toContain("🔀 PR #7 opened");
    expect(msg.text).toContain('<a href="' + repo + '/pull/7">Add feature</a>');
    expect(msg.text.match(/dash/g)).toHaveLength(1);
    expect(msg.buttons?.[1].url).toBe(repo + "/pull/7/files");
  });

  it("uses GitHub's merged flag to distinguish merged and closed PRs", () => {
    const closed = { ...pr, action: "closed" };
    const merged = { ...closed, pull_request: { ...pr.pull_request, merged: true, merge_commit_sha: "123" } };
    const zh = { locale: "zh" } as const;
    expect(formatGitHubWebhook("pull_request", closed, zh)?.text).toContain("PR #7 已关闭");
    const msg = formatGitHubWebhook("pull_request", merged, zh)!;
    expect(msg.text).toContain("PR #7 已合并");
    expect(msg.text).toContain("<code>feature/foo</code> → <code>main</code>");
    expect(msg.buttons?.[1]).toEqual({ text: "查看合并提交", url: repo + "/commit/123" });
  });

  it("keeps workflow details in three lines without repeating the conclusion", () => {
    const payload = buildWorkflowRunPayload("success");
    const msg = formatGitHubWebhook("workflow_run", payload)!;
    expect(msg.text.split("\n")).toHaveLength(3);
    expect(msg.text).toContain('✅ <b><a href="' + payload.workflow_run?.html_url + '">Cloudflare Worker Checks #42</a> succeeded</b>');
    expect(msg.text).toContain("<code>main</code>");
    expect(msg.text).toContain('<a href="' + repo + '/commit/abcdef1234567890">abcdef1</a>');
    expect(msg.text).toContain("Push · 2m 30s");
    expect(msg.text).not.toContain("completed");
    expect(msg.buttons).toEqual([{ text: "View run", url: payload.workflow_run?.html_url }]);
  });

  it("localizes failure and distinguishes cancelled runs", () => {
    const msg = formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("failure"), { locale: "zh" })!;
    expect(msg.text).toContain("❌");
    expect(msg.text).toContain(" #42</a> 失败");
    expect(msg.text).toContain("推送 · 2 分 30 秒");
    expect(msg.buttons?.[0].text).toBe("查看运行日志");
    const cancelled = formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("cancelled"))!;
    expect(cancelled.text).toContain("⏹️");
    expect(cancelled.text).toContain("cancelled");
  });

  it("returns null for skipped or unfinished workflow_run events", () => {
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("skipped"))).toBeNull();
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload(null, "in_progress"))).toBeNull();
    expect(formatGitHubWebhook("workflow_run", { sender: { login: "dash" } })).toBeNull();
  });

  it("keeps issue and discussion actions readable and escapes links only in HTML", () => {
    const item = { title: "One & two", number: 3, html_url: repo + "/issues/3?a=1&b=2" };
    const payload = { sender, repository, action: "reopened", issue: item, discussion: item };
    for (const event of ["issues", "discussion"]) {
      const msg = formatGitHubWebhook(event, payload, { locale: "zh" })!;
      expect(msg.text).toContain("#3 已重新开启");
      expect(msg.text).toContain('a=1&amp;b=2">One &amp; two</a>');
      expect(msg.buttons?.[0].url).toBe(item.html_url);
    }
  });

  it("links only live refs, preserving slashes and encoding special characters", () => {
    const payload = { sender, repository, ref_type: "branch", ref: "feature/fix#1" };
    expect(formatGitHubWebhook("create", payload)?.buttons?.[0].url).toBe(repo + "/tree/feature/fix%231");
    const tag = formatGitHubWebhook("create", { ...payload, ref_type: "tag", ref: "v1" }, { locale: "zh" });
    expect(tag?.buttons?.[0].text).toBe("查看标签");
    const deleted = formatGitHubWebhook("delete", payload, { locale: "zh" })!;
    expect(deleted.text).toContain("分支已删除");
    expect(deleted.buttons?.[0].url).toBe(repo);
  });

  it("keeps repository events compact and supports organization-only pings", () => {
    const payload = { sender, repository, action: "deleted", forkee: { full_name: "octo/repo", html_url: repo + "-fork" } };
    expect(formatGitHubWebhook("star", payload)?.text).toContain("Star removed");
    expect(formatGitHubWebhook("public", payload)?.text.match(/Codertocat\/Hello-World<\/a>/g)).toHaveLength(1);
    expect(formatGitHubWebhook("fork", payload)?.buttons?.[1].url).toBe(payload.forkee.html_url);
    const ping = formatGitHubWebhook("ping", { sender, organization: { login: "org" } })!;
    expect(ping.text).toContain("org");
    expect(ping.buttons).toEqual([]);
  });

  it("returns null for unsupported events", () => {
    const text = formatGitHubWebhook("unknown", {
      sender: { login: "dash" },
    });

    expect(text).toBeNull();
  });
});
