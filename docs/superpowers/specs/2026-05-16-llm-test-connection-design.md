# LLM 配置测试连接功能

## 问题

LlmConfig 组件只提供表单输入（Base URL、API Key、Model、Voice），用户无法验证配置是否正确，只能在实际翻译时才发现连接问题。

## 方案

在 LlmConfig 组件中新增"测试连接"按钮，通过 background 发送一条最小 chat completion 请求（max_tokens: 1）来验证配置连通性，结果以行内提示展示。

## 交互流程

1. LlmConfig 底部新增"测试连接"按钮
2. 点击后按钮变为 loading 状态（禁用 + "测试中..."）
3. 通过 `chrome.runtime.sendMessage` 发送 `testConnection` 消息到 background
4. Background 调用 `callLlm` 发送 `{"role":"user","content":"Hi"}` 请求，`max_tokens: 1`
5. 成功 → 按钮旁显示绿色"连接成功"
6. 失败 → 按钮旁显示红色错误信息（如 "401: Unauthorized"）
7. 3 秒后状态文字自动消失

## 改动范围

| 文件 | 改动 |
|------|------|
| `src/shared/messages.ts` | 新增 `testConnection` 和 `testConnectionResult` 消息类型 |
| `src/background/index.ts` | `callLlm` 新增可选 `maxTokens` 参数；新增 `testConnection` 消息处理 |
| `src/popup/components/LlmConfig.vue` | 新增"测试连接"按钮 + 行内状态展示 |

## 消息类型

```ts
| { type: 'testConnection'; config: LlmConfig }
| { type: 'testConnectionResult'; success: boolean; error?: string }
```

## Background 处理

`callLlm` 新增可选参数 `maxTokens?: number`，传入时在请求 body 中加入 `max_tokens`。

```ts
case 'testConnection': {
  try {
    await callLlm('Hi', message.config, 1)
    sendResponse({ type: 'testConnectionResult', success: true })
  } catch (err: any) {
    sendResponse({ type: 'testConnectionResult', success: false, error: err.message })
  }
  break
}
```

## UI 细节

- 按钮样式：小号按钮，与现有输入框风格一致
- 成功：绿色文字 "连接成功"
- 失败：红色文字，显示错误信息
- Loading：按钮文字变为 "测试中..." 并禁用
- 状态文字 3 秒后自动消失
