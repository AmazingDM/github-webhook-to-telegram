import type { Locale } from "./types";

/**
 * 将任意语言配置值归一化为支持的语言代码。
 * 接受 `zh`/`en` 及 `zh-CN`、`zh_CN`、`en-US` 等写法（大小写不敏感），其余返回 null。
 */
export function parseLocale(value: unknown): Locale | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized.startsWith("zh")) {
    return "zh";
  }
  if (normalized.startsWith("en")) {
    return "en";
  }
  return null;
}

function isPresent(value: unknown): boolean {
  return value !== undefined && value !== null && value !== "";
}

/**
 * 按「路由 locale > 全局 NOTIFICATION_LOCALE > en」解析最终语言。
 * 任一层非法（非空但无法识别）时打警告日志并回退，不因此拒绝启动。
 */
export function resolveLocale(globalValue: unknown, routeValue?: unknown): Locale {
  const route = parseLocale(routeValue);
  if (route) {
    return route;
  }
  if (isPresent(routeValue)) {
    console.warn("路由 locale 配置非法，已回退到全局语言设置：", routeValue);
  }

  const global = parseLocale(globalValue);
  if (global) {
    return global;
  }
  if (isPresent(globalValue)) {
    console.warn("NOTIFICATION_LOCALE 配置非法，已回退到默认语言 en：", globalValue);
  }

  return "en";
}
