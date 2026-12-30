import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleRequest } from "../src/index";
import type { Env } from "../src/types";
import { baseEnv, signBody } from "./helpers";

function buildPullRequestBody(): string {
  return JSON.stringify({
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
}

async function sendWebhook(event: string, body: string, env: Env) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetchMock);

  const response = await handleRequest(
    new Request("https://example.com/", {
      method: "POST",
      headers: {
        "User-Agent": "GitHub-Hookshot/abc123",
        "Content-Type": "application/json",
        "X-GitHub-Event": event,
        "X-Hub-Signature-256": `sha256=${signBody("repo-secret", body)}`,
      },
      body,
    }),
    env,
  );

  const sentText = fetchMock.mock.calls.length
    ? (new URLSearchParams(String(fetchMock.mock.calls[0]?.[1]?.body)).get("text") ?? "")
    : "";
  return { response, sentText, fetchMock };
}

function envWithRouteLocale(locale: string): Env {
  return {
    ...baseEnv,
    HOOK_CONFIG_JSON: JSON.stringify({
      gh_webhooks: {
        "Codertocat/Hello-World": {
          chat_id: -1001234567890,
          secret: "repo-secret",
          locale,
        },
      },
    }),
  };
}

describe("worker handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("非 POST 请求返回 405", async () => {
    const response = await handleRequest(new Request("https://example.com/"), baseEnv);
    expect(response.status).toBe(405);
  });

  it("未知路径返回 404", async () => {
    const response = await handleRequest(
      new Request("https://example.com/health", { method: "POST" }),
      baseEnv,
    );
    expect(response.status).toBe(404);
  });

  it("未支持的事件返回 nothing to send", async () => {
    const body = JSON.stringify({
      sender: { login: "dash" },
      repository: {
        full_name: "Codertocat/Hello-World",
      },
    });

    const response = await handleRequest(
      new Request("https://example.com/", {
        method: "POST",
        headers: {
          "User-Agent": "GitHub-Hookshot/abc123",
          "Content-Type": "application/json",
          "X-GitHub-Event": "watch",
          "X-Hub-Signature-256": `sha256=${signBody("repo-secret", body)}`,
        },
        body,
      }),
      baseEnv,
    );

    expect(await response.text()).toBe("Send to Telegram: nothing to send");
  });

  it("发送成功时返回 succeed", async () => {
    const body = JSON.stringify({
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

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    const response = await handleRequest(
      new Request("https://example.com/", {
        method: "POST",
        headers: {
          "User-Agent": "GitHub-Hookshot/abc123",
          "Content-Type": "application/json",
          "X-GitHub-Event": "pull_request",
          "X-Hub-Signature-256": `sha256=${signBody("repo-secret", body)}`,
        },
        body,
      }),
      baseEnv,
    );

    expect(await response.text()).toBe("Send to Telegram: succeed");
  });

  it("show_author 为 false 时不把人名发到 Telegram", async () => {
    const body = JSON.stringify({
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
        user: { login: "octocat" },
      },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleRequest(
      new Request("https://example.com/", {
        method: "POST",
        headers: {
          "User-Agent": "GitHub-Hookshot/abc123",
          "Content-Type": "application/json",
          "X-GitHub-Event": "pull_request",
          "X-Hub-Signature-256": `sha256=${signBody("repo-secret", body)}`,
        },
        body,
      }),
      {
        ...baseEnv,
        HOOK_CONFIG_JSON: JSON.stringify({
          gh_webhooks: {
            "Codertocat/Hello-World": {
              chat_id: -1001234567890,
              secret: "repo-secret",
              show_author: false,
            },
          },
        }),
      },
    );

    expect(await response.text()).toBe("Send to Telegram: succeed");
    const sent = new URLSearchParams(String(fetchMock.mock.calls[0]?.[1]?.body));
    const text = sent.get("text") ?? "";
    expect(text).toContain("Add feature");
    expect(text).not.toContain("Actor");
    expect(text).not.toContain("Author");
    expect(text).not.toContain("dash");
    expect(text).not.toContain("octocat");
  });

  it("全局 NOTIFICATION_LOCALE 生效时中文推送", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { sentText } = await sendWebhook("pull_request", buildPullRequestBody(), {
      ...baseEnv,
      NOTIFICATION_LOCALE: "zh-CN",
    });

    expect(sentText).toContain("<b>🔀 PR #7 已开启</b>");
    expect(sentText).toContain("Codertocat/Hello-World");
    warn.mockRestore();
  });

  it("在同一个静音 HTML 请求中发送一行 GitHub 直达按钮", async () => {
    const { fetchMock } = await sendWebhook("pull_request", buildPullRequestBody(), envWithRouteLocale("zh"));
    expect(fetchMock).toHaveBeenCalledOnce();
    const body = new URLSearchParams(fetchMock.mock.calls[0][1].body);
    expect(body.get("chat_id")).toBe("-1001234567890");
    expect(body.get("parse_mode")).toBe("HTML");
    expect(body.get("disable_notification")).toBe("true");
    expect(body.get("disable_web_page_preview")).toBe("true");
    const pr = "https://github.com/Codertocat/Hello-World/pull/7";
    expect(JSON.parse(body.get("reply_markup")!)).toEqual({
      inline_keyboard: [[
        { text: "查看 PR", url: pr },
        { text: "查看代码差异", url: pr + "/files" },
      ]],
    });
  });

  it("路由 locale 覆盖全局语言", async () => {
    const { sentText } = await sendWebhook("pull_request", buildPullRequestBody(), {
      ...envWithRouteLocale("zh"),
      NOTIFICATION_LOCALE: "en",
    });

    expect(sentText).toContain("<b>🔀 PR #7 已开启</b>");
  });

  it("路由 locale 非法时回退到全局语言", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { sentText } = await sendWebhook("pull_request", buildPullRequestBody(), {
      ...envWithRouteLocale("fr"),
      NOTIFICATION_LOCALE: "zh",
    });

    expect(sentText).toContain("<b>🔀 PR #7 已开启</b>");
    warn.mockRestore();
  });

  it("全局语言非法时回退到英文", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { sentText } = await sendWebhook("pull_request", buildPullRequestBody(), {
      ...baseEnv,
      NOTIFICATION_LOCALE: "fr",
    });

    expect(sentText).toContain("<b>🔀 PR #7 opened</b>");
    warn.mockRestore();
  });

  it("workflow_run 已完成时推送，跳过时不发送", async () => {
    const buildBody = (conclusion: string | null, status: string) =>
      JSON.stringify({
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
      });

    const skipped = await sendWebhook("workflow_run", buildBody("skipped", "completed"), baseEnv);
    expect(await skipped.response.text()).toBe("Send to Telegram: nothing to send");
    expect(skipped.fetchMock).not.toHaveBeenCalled();

    const completed = await sendWebhook("workflow_run", buildBody("success", "completed"), baseEnv);
    expect(await completed.response.text()).toBe("Send to Telegram: succeed");
    expect(completed.sentText).toContain(" #42</a> succeeded</b>");
    expect(completed.sentText).toContain("Cloudflare Worker Checks");
  });
});
