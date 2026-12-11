# 更新记录

> English: [changelog.md](changelog.md)

## 当前版本
- 新增 `workflow_run` 通知：只推送已完成且结论为 `success` / `failure` / `cancelled` 的 GitHub Actions 运行，包含工作流名、分支、提交、运行编号、触发事件和耗时。
- Telegram 消息支持简体中文：全局变量 `NOTIFICATION_LOCALE`（默认 `en`，或 `zh`）或 `HOOK_CONFIG_JSON` 路由级 `locale` 二选其一设置；未设置或写错时回退为 `en`。
- 每个转发目标可设 `show_author: false`，Telegram 消息将不带 Actor / Author 人名。
- 推荐使用 fork + GitHub Actions Secrets + 手动发布或 tag 发布的部署方式。
- 普通提交只运行检查，手动运行 deploy workflow 或推送 Git tag 才发布到 Cloudflare Worker。
- fork 仓库可以使用每日 `Sync Upstream` workflow，在安全时快进同步上游。
- `BOT_TOKEN` 和 `HOOK_CONFIG_JSON` 由部署 workflow 同步为 Worker Secrets；可选的 `NOTIFICATION_LOCALE` 已设置时一并同步。
- 使用 pnpm、Node.js 24、TypeScript、Vitest 和 Wrangler。

## 初始 Workers 版本
- 从 Python `aiohttp` 重写为 Cloudflare Workers + TypeScript。
- 拆分配置解析、GitHub 校验、消息格式化和 Telegram 发送逻辑。
- 新增测试覆盖：配置、签名校验、消息格式、Telegram 调用和 Worker 响应。
- 新增中英文文档。
