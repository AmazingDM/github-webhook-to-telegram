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

  it("formats push events as structured English messages", () => {
    const text = formatGitHubWebhook("push", {
      sender: { login: "dash" },
      ref: "refs/heads/main",
      repository: {
        full_name: "Codertocat/Hello-World",
        html_url: "https://github.com/Codertocat/Hello-World",
        stargazers_count: 1,
        forks_count: 2,
      },
      commits: [
        {
          id: "abcdef123456",
          message: "Fix <bug>",
          url: "https://github.com/Codertocat/Hello-World/commit/abcdef1",
          author: { username: "dash" },
        },
      ],
    });

    expect(text).toContain("🚀 <b>Push Update</b>");
    expect(text).toContain("<b>Branch</b> · <code>main</code>");
    expect(text).toContain("Fix &lt;bug&gt;");
    expect(text).toContain("<b>Commits</b> · 1");
    expect(text).toContain("Author: <code>dash</code>");
    expect(text).toContain("<b>Actor</b> · <code>dash</code>");
  });

  it("omits actor and author lines when showAuthor is false", () => {
    const payload = {
      sender: { login: "dash" },
      ref: "refs/heads/main",
      repository: {
        full_name: "Codertocat/Hello-World",
        html_url: "https://github.com/Codertocat/Hello-World",
        stargazers_count: 1,
        forks_count: 2,
      },
      commits: [
        {
          id: "abcdef123456",
          message: "Fix <bug>",
          url: "https://github.com/Codertocat/Hello-World/commit/abcdef1",
          author: { username: "dash" },
        },
      ],
    };

    const text = formatGitHubWebhook("push", payload, { showAuthor: false });

    expect(text).toContain("🚀 <b>Push Update</b>");
    expect(text).toContain("Fix &lt;bug&gt;");
    expect(text).not.toContain("Actor");
    expect(text).not.toContain("Author");
    expect(text).not.toContain("dash");
  });

  it("formats pull request events with title links", () => {
    const text = formatGitHubWebhook("pull_request", {
      sender: { login: "dash" },
      action: "opened",
      number: 7,
      repository: {
        full_name: "Codertocat/Hello-World",
        html_url: "https://github.com/Codertocat/Hello-World",
        stargazers_count: 1,
        forks_count: 2,
      },
      pull_request: {
        html_url: "https://github.com/Codertocat/Hello-World/pull/7",
        title: "Add feature",
        user: { login: "dash" },
      },
    });

    expect(text).toContain("🔀 <b>Pull Request Activity</b>");
    expect(text).toContain("<b>Action</b> · <code>opened</code>");
    expect(text).toContain('href="https://github.com/Codertocat/Hello-World/pull/7"');
    expect(text).toContain("Add feature");
    expect(text).toContain("<b>Actor</b> · <code>dash</code>");
    expect(text).toContain("<b>Author</b> · <code>dash</code>");
  });

  it("omits pull request actor and author when showAuthor is false", () => {
    const text = formatGitHubWebhook(
      "pull_request",
      {
        sender: { login: "dash" },
        action: "opened",
        number: 7,
        repository: {
          full_name: "Codertocat/Hello-World",
          html_url: "https://github.com/Codertocat/Hello-World",
          stargazers_count: 1,
          forks_count: 2,
        },
        pull_request: {
          html_url: "https://github.com/Codertocat/Hello-World/pull/7",
          title: "Add feature",
          user: { login: "dash" },
        },
      },
      { showAuthor: false },
    );

    expect(text).toContain("Add feature");
    expect(text).not.toContain("Actor");
    expect(text).not.toContain("Author");
    expect(text).not.toContain("dash");
  });

  it("formats completed workflow_run success events in English", () => {
    const text = formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("success"));

    expect(text).toContain("✅ <b>Workflow Succeeded</b>");
    expect(text).toContain("<b>Repository</b>");
    expect(text).toContain("<b>Workflow</b>");
    expect(text).toContain("Cloudflare Worker Checks");
    expect(text).toContain('href="https://github.com/Codertocat/Hello-World/actions/runs/123"');
    expect(text).toContain("<b>Conclusion</b> · Success");
    expect(text).toContain("<b>Branch</b> · <code>main</code>");
    expect(text).toContain('href="https://github.com/Codertocat/Hello-World/commit/abcdef1234567890"');
    expect(text).toContain("<code>abcdef1</code>");
    expect(text).toContain("<b>Run</b> · #42");
    expect(text).toContain("<b>Trigger event</b> · <code>push</code>");
    expect(text).toContain("<b>Duration</b> · 2m 30s");
  });

  it("formats workflow_run failure and cancelled titles by conclusion", () => {
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("failure"))).toContain(
      "❌ <b>Workflow Failed</b>",
    );
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("cancelled"))).toContain(
      "⏹️ <b>Workflow Cancelled</b>",
    );
  });

  it("returns null for skipped or unfinished workflow_run events", () => {
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("skipped"))).toBeNull();
    expect(formatGitHubWebhook("workflow_run", buildWorkflowRunPayload(null, "in_progress"))).toBeNull();
    expect(formatGitHubWebhook("workflow_run", { sender: { login: "dash" } })).toBeNull();
  });

  it("formats workflow_run events in Chinese", () => {
    const text = formatGitHubWebhook("workflow_run", buildWorkflowRunPayload("failure"), {
      locale: "zh",
    });

    expect(text).toContain("❌ <b>工作流失败</b>");
    expect(text).toContain("<b>仓库</b>");
    expect(text).toContain("<b>工作流</b>");
    expect(text).toContain("<b>结论</b> · 失败");
    expect(text).toContain("<b>分支</b> · <code>main</code>");
    expect(text).toContain("<b>提交</b>");
    expect(text).toContain("<b>运行编号</b> · #42");
    expect(text).toContain("<b>触发事件</b> · <code>push</code>");
    expect(text).toContain("<b>耗时</b> · 2 分 30 秒");
  });

  it("formats push events in Chinese when locale is zh", () => {
    const text = formatGitHubWebhook(
      "push",
      {
        sender: { login: "dash" },
        ref: "refs/heads/main",
        repository: {
          full_name: "Codertocat/Hello-World",
          html_url: "https://github.com/Codertocat/Hello-World",
          stargazers_count: 1,
          forks_count: 2,
        },
        commits: [
          {
            id: "abcdef123456",
            message: "Ship release",
            url: "https://github.com/Codertocat/Hello-World/commit/abcdef1",
            author: { username: "dash" },
          },
        ],
      },
      { locale: "zh" },
    );

    expect(text).toContain("🚀 <b>推送更新</b>");
    expect(text).toContain("<b>仓库</b>");
    expect(text).toContain("<b>操作者</b> · <code>dash</code>");
    expect(text).toContain("<b>分支</b> · <code>main</code>");
    expect(text).toContain("<b>提交数</b> · 1");
    expect(text).toContain("作者： <code>dash</code>");
  });

  it("returns null for unsupported events", () => {
    const text = formatGitHubWebhook("unknown", {
      sender: { login: "dash" },
    });

    expect(text).toBeNull();
  });
});
