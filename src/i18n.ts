import type { Locale } from "./types";

export interface EventMeta {
  icon: string;
  label: string;
}

export interface UiStrings {
  repository: string;
  target: string;
  actor: string;
  action: string;
  type: string;
  name: string;
  link: string;
  viewReference: string;
  refFallback: string;
  branch: string;
  commits: string;
  author: string;
  id: string;
  title: string;
  newRepo: string;
  workflow: string;
  conclusion: string;
  conclusions: Record<string, string>;
  commit: string;
  run: string;
  triggerEvent: string;
  duration: string;
  stars: string;
  forks: string;
  missingRepositoryData: string;
  missingPullRequestData: string;
  missingIssueData: string;
  missingDiscussionData: string;
  missingForkData: string;
  noCommitSummary: string;
  pingMessage: string;
}

export const EVENT_META: Record<Locale, Record<string, EventMeta>> = {
  en: {
    create: { icon: "🌱", label: "Reference Created" },
    delete: { icon: "🗑️", label: "Reference Deleted" },
    discussion: { icon: "💬", label: "Discussion Activity" },
    fork: { icon: "🍴", label: "Repository Forked" },
    issues: { icon: "🐞", label: "Issue Activity" },
    ping: { icon: "📡", label: "Webhook Ping" },
    public: { icon: "🌍", label: "Repository Public" },
    pull_request: { icon: "🔀", label: "Pull Request Activity" },
    push: { icon: "🚀", label: "Push Update" },
    star: { icon: "⭐", label: "Stars Updated" },
    workflow_run: { icon: "⚙️", label: "Workflow Run Completed" },
  },
  zh: {
    create: { icon: "🌱", label: "引用已创建" },
    delete: { icon: "🗑️", label: "引用已删除" },
    discussion: { icon: "💬", label: "讨论动态" },
    fork: { icon: "🍴", label: "仓库已派生" },
    issues: { icon: "🐞", label: "Issue 动态" },
    ping: { icon: "📡", label: "Webhook Ping" },
    public: { icon: "🌍", label: "仓库已公开" },
    pull_request: { icon: "🔀", label: "Pull Request 动态" },
    push: { icon: "🚀", label: "推送更新" },
    star: { icon: "⭐", label: "星标变化" },
    workflow_run: { icon: "⚙️", label: "工作流运行完成" },
  },
};

export const WORKFLOW_RUN_META: Record<
  Locale,
  Record<"success" | "failure" | "cancelled", EventMeta>
> = {
  en: {
    success: { icon: "✅", label: "Workflow Succeeded" },
    failure: { icon: "❌", label: "Workflow Failed" },
    cancelled: { icon: "⏹️", label: "Workflow Cancelled" },
  },
  zh: {
    success: { icon: "✅", label: "工作流成功" },
    failure: { icon: "❌", label: "工作流失败" },
    cancelled: { icon: "⏹️", label: "工作流已取消" },
  },
};

export const UI_STRINGS: Record<Locale, UiStrings> = {
  en: {
    repository: "Repository",
    target: "Target",
    actor: "Actor",
    action: "Action",
    type: "Type",
    name: "Name",
    link: "Link",
    viewReference: "View reference",
    refFallback: "ref",
    branch: "Branch",
    commits: "Commits",
    author: "Author",
    id: "ID",
    title: "Title",
    newRepo: "New repo",
    workflow: "Workflow",
    conclusion: "Conclusion",
    conclusions: {
      success: "Success",
      failure: "Failure",
      cancelled: "Cancelled",
    },
    commit: "Commit",
    run: "Run",
    triggerEvent: "Trigger event",
    duration: "Duration",
    stars: "stars",
    forks: "forks",
    missingRepositoryData: "Missing repository data",
    missingPullRequestData: "Missing pull request data",
    missingIssueData: "Missing issue data",
    missingDiscussionData: "Missing discussion data",
    missingForkData: "Missing fork data",
    noCommitSummary: "No commit summary was included in this push payload.",
    pingMessage: "The webhook endpoint is reachable and GitHub ping validation passed.",
  },
  zh: {
    repository: "仓库",
    target: "目标",
    actor: "操作者",
    action: "动作",
    type: "类型",
    name: "名称",
    link: "链接",
    viewReference: "查看引用",
    refFallback: "引用",
    branch: "分支",
    commits: "提交数",
    author: "作者",
    id: "ID",
    title: "标题",
    newRepo: "新仓库",
    workflow: "工作流",
    conclusion: "结论",
    conclusions: {
      success: "成功",
      failure: "失败",
      cancelled: "已取消",
    },
    commit: "提交",
    run: "运行编号",
    triggerEvent: "触发事件",
    duration: "耗时",
    stars: "星标",
    forks: "派生",
    missingRepositoryData: "缺少仓库数据",
    missingPullRequestData: "缺少 Pull Request 数据",
    missingIssueData: "缺少 Issue 数据",
    missingDiscussionData: "缺少讨论数据",
    missingForkData: "缺少派生数据",
    noCommitSummary: "本次推送载荷未包含提交摘要。",
    pingMessage: "Webhook 端点可达，GitHub ping 验证已通过。",
  },
};

export function getUiStrings(locale: Locale): UiStrings {
  return UI_STRINGS[locale];
}

export function normalizeFormatLocale(locale?: Locale): Locale {
  return locale === "zh" ? "zh" : "en";
}
