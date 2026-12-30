# 使用教程

> English: [usage.md](usage.md)

这份教程解释运行时配置本身：Telegram、`HOOK_CONFIG_JSON`、GitHub Webhook 如何对应。部署步骤见 [deployment.zh-CN.md](deployment.zh-CN.md)。

## 1. Telegram Bot
1. 在 Telegram 打开 [BotFather](https://t.me/BotFather)。
2. 发送 `/newbot` 创建机器人。
3. 记录 Token，作为 `BOT_TOKEN`。
4. 把机器人加入目标私聊、群组或频道。
5. 确认机器人能发送消息。

`chat_id` 可以是：
- 数字 ID，例如 `-1001234567890`。
- 公开频道用户名，例如 `@channel_name`。

## 2. `HOOK_CONFIG_JSON`
最小配置：

```json
{"gh_webhooks":{"your-name/your-repo":{"chat_id":-1001234567890,"secret":"replace-with-random-secret"}}}
```

多路由配置：

```json
{
  "gh_webhooks": {
    "your-name/your-repo": {
      "chat_id": -1001234567890,
      "secret": "repo-secret"
    },
    "your-org": {
      "chat_id": "@your_channel",
      "secret": "org-secret"
    }
  }
}
```

保存到 GitHub Secrets 时必须压成一行：

```json
{"gh_webhooks":{"your-name/your-repo":{"chat_id":-1001234567890,"secret":"repo-secret"},"your-org":{"chat_id":"@your_channel","secret":"org-secret"}}}
```

匹配顺序：
1. 先匹配 `organization.login`。
2. 再匹配 `repository.full_name`。

所以组织级配置会覆盖仓库级配置。

可选字段 `show_author` 默认为 `true`。设为 `false` 时，消息会隐藏操作者、提交作者和 PR 作者。仓库名、分支名和标题中出现的人名仍会显示。必须是布尔值，其他类型会整份配置拒掉。

```json
{
  "gh_webhooks": {
    "your-name/your-repo": {
      "chat_id": -1001234567890,
      "secret": "repo-secret",
      "show_author": false
    }
  }
}
```

可选字段 `locale` 按路由选择 Telegram 消息语言：`zh` 为简体中文，`en` 为英文。它会覆盖全局环境变量 `NOTIFICATION_LOCALE`（部署时可作为可选的 GitHub Secret 设置，本地开发时写进 `.dev.vars`）。解析顺序为路由 `locale`、再 `NOTIFICATION_LOCALE`、最后兜底 `en`。取值大小写不敏感，也接受 `zh-CN` / `zh_CN` / `en-US` 等写法。与 `show_author` 不同，`locale` 写错不会拒掉整份配置——Worker 只打一条警告日志并回退；全局变量写错同样回退到 `en`。只翻译模板和按钮，提交摘要、PR 标题等保留原语言。

```json
{
  "gh_webhooks": {
    "your-name/your-repo": {
      "chat_id": -1001234567890,
      "secret": "repo-secret",
      "locale": "zh"
    }
  }
}
```

## 3. Webhook Secret
`secret` 不是 Telegram token。它用于校验 GitHub Webhook 签名。

GitHub 发送请求时会用 Webhook 页面填写的 `Secret` 对请求体计算 HMAC-SHA256，并放到 `X-Hub-Signature-256` 请求头。Worker 会用 `HOOK_CONFIG_JSON` 中命中的 `secret` 重新计算并比较。

如果两边不一致，Worker 返回 `403`。

## 4. GitHub Webhook
在目标仓库或组织中打开：

`Settings -> Webhooks -> Add webhook`

填写：

```text
Payload URL: https://<worker-name>.<your-subdomain>.workers.dev/
Content type: application/json
Secret: repo-secret
Which events would you like to trigger this webhook?: Send me everything
Active: checked
```

建议第一次选择 `Send me everything`，确认链路正常后再按需要缩小事件范围。

## 5. 支持事件
当前会生成 Telegram 消息的事件：
- `create`
- `delete`
- `discussion`
- `fork`
- `issues`
- `ping`
- `public`
- `pull_request`
- `push`
- `star`
- `workflow_run`（仅结论为 `success`、`failure`、`cancelled` 且状态为 `completed` 的运行；其他结论和未完成的运行不推送）

不支持的事件不会报错，只会返回没有可发送内容。

每次推送按从新到旧的顺序展示最多 10 条提交，每条只取第一行，最长 100 个字符。超过 3 条时使用 Telegram 可折叠引用。点击短 SHA 查看单次提交，点击「查看全部变更」打开 GitHub 提供的比较链接。PR、Issue 和工作流也会附上相应的 GitHub 链接按钮，无需额外配置。

## 6. 本地验证
本地验证不是 fork 自动部署必需项。

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

本地运行：

```bash
cp .dev.vars.example .dev.vars
pnpm dev
```

`.dev.vars` 示例：

```dotenv
BOT_TOKEN=123456:your-real-bot-token
HOOK_CONFIG_JSON={"gh_webhooks":{"your-name/your-repo":{"chat_id":-1001234567890,"secret":"repo-secret"}}}
NOTIFICATION_LOCALE=zh
```

不要提交 `.dev.vars`。

## 7. 验证通知
1. 在 GitHub Webhook 页面打开最新 delivery。
2. 确认 HTTP 状态成功。
3. 打开 Telegram，确认收到消息。

常见问题：
- `403`：Secret 不一致、仓库未命中配置、Content type 不是 JSON。
- GitHub 成功但 Telegram 无消息：机器人没权限、`BOT_TOKEN` 错误、事件不受支持。
- 改了 GitHub Secrets 但线上没变：手动运行 deploy workflow，或推送新 tag 重新部署。
