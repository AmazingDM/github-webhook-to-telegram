import { describe, expect, it, vi } from "vitest";
import { parseHookConfig, resolveHookTarget } from "../src/config";
import { parseLocale, resolveLocale } from "../src/locale";
import { baseEnv } from "./helpers";

describe("config", () => {
  it("可以解析合法配置", () => {
    const config = parseHookConfig(baseEnv);
    expect(config.gh_webhooks["octo-org"]?.chat_id).toBe("@octo");
  });

  it("会拒绝非法 JSON", () => {
    expect(() =>
      parseHookConfig({
        ...baseEnv,
        HOOK_CONFIG_JSON: "{not-json}",
      }),
    ).toThrow(/不是合法 JSON/);
  });

  it("优先按组织名匹配，然后再按仓库名匹配", () => {
    const config = parseHookConfig(baseEnv);
    const target = resolveHookTarget(config, "Codertocat/Hello-World", "octo-org");
    expect(target?.secret).toBe("org-secret");
  });

  it("接受可选的 show_author 布尔值", () => {
    const config = parseHookConfig({
      ...baseEnv,
      HOOK_CONFIG_JSON: JSON.stringify({
        gh_webhooks: {
          "octo-org": {
            chat_id: "@octo",
            secret: "org-secret",
            show_author: false,
          },
        },
      }),
    });

    expect(config.gh_webhooks["octo-org"]?.show_author).toBe(false);
  });

  it("接受可选的 locale 字符串", () => {
    const config = parseHookConfig({
      ...baseEnv,
      HOOK_CONFIG_JSON: JSON.stringify({
        gh_webhooks: {
          "octo-org": {
            chat_id: "@octo",
            secret: "org-secret",
            locale: "zh-CN",
          },
        },
      }),
    });

    expect(config.gh_webhooks["octo-org"]?.locale).toBe("zh-CN");
  });

  it("归一化常见的 locale 写法", () => {
    expect(parseLocale("zh")).toBe("zh");
    expect(parseLocale("zh-CN")).toBe("zh");
    expect(parseLocale("ZH_CN")).toBe("zh");
    expect(parseLocale(" en-US ")).toBe("en");
    expect(parseLocale("fr")).toBeNull();
    expect(parseLocale(undefined)).toBeNull();
    expect(parseLocale(123)).toBeNull();
  });

  it("按路由优先、全局兜底、默认 en 的顺序解析语言", () => {
    expect(resolveLocale("en", "zh")).toBe("zh");
    expect(resolveLocale("zh-CN", undefined)).toBe("zh");
    expect(resolveLocale("en", "fr")).toBe("en");
    expect(resolveLocale(undefined, undefined)).toBe("en");
    expect(resolveLocale("", "")).toBe("en");
  });

  it("语言配置非法时只回退并警告，不抛错", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(resolveLocale("zh", "fr")).toBe("zh");
    expect(resolveLocale("fr", undefined)).toBe("en");
    expect(warn).toHaveBeenCalledTimes(2);

    warn.mockRestore();
  });

  it("会拒绝非布尔的 show_author", () => {
    expect(() =>
      parseHookConfig({
        ...baseEnv,
        HOOK_CONFIG_JSON: JSON.stringify({
          gh_webhooks: {
            "octo-org": {
              chat_id: "@octo",
              secret: "org-secret",
              show_author: "false",
            },
          },
        }),
      }),
    ).toThrow(/结构不合法/);
  });
});
