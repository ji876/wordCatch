# WordCatch

浏览器划词翻译 + 生词本扩展。在网页上选中单词或句子，即时获取 LLM 翻译，自动收藏到生词本方便复习。

## 功能特性

- **即时翻译** — 在任意网页选中文本，单词显示音标、词性、释义、例句，句子直接翻译
- **生词本** — 自动收藏查过的单词，保留上下文（原句、来源页面），支持搜索、按天/月分组、导出/导入
- **多种触发模式** — 选中即翻译、点击图标翻译、快捷键翻译（默认 `Alt+T`）
- **LLM 驱动** — 支持任何 OpenAI 兼容 API（OpenAI、DeepSeek、Qwen 等），翻译和语音合成均由 LLM 提供
- **语音朗读** — 浏览器内置语音合成，或 LLM TTS（OpenAI 兼容的 `/audio/speech` 接口）
- **多种主题** — 浅色、深色、侧栏三种显示模式
- **高亮定位** — 在生词本中点击单词，跳回原页面并高亮定位
- **多语种** — 支持英语、中文、日语、韩语、法语、德语、西班牙语、俄语

## 安装

### 开发模式

```bash
npm install
npm run dev
```

在 Chrome 中打开 `chrome://extensions`，开启开发者模式，点击「加载已解压的扩展程序」，选择 `dist` 目录。

### 构建

```bash
npm run build
```

生产构建产物在 `dist` 目录中。

## 使用方法

1. 点击浏览器工具栏的 WordCatch 图标打开弹窗
2. 进入**设置**标签页，配置 LLM API（地址、API Key、模型）
3. 在任意网页选中文本：
   - **单词** — 显示音标、释义、例句，自动收藏到生词本
   - **句子** — 在弹窗中显示翻译
4. 打开弹窗 → **错题本**标签页，可浏览、搜索、导出、导入单词

## 技术栈

- **Vue 3** + TypeScript
- **Vite** + [@crxjs/vite-plugin](https://github.com/nicedoc/vite-plugin-crx)（Chrome 扩展 Manifest V3）
- **Chrome Extensions API**（storage、activeTab、background service worker）

## 项目结构

```
public/
└── icons/            # 扩展图标（16px、48px、128px）
src/
├── background/       # Service Worker — LLM 翻译、TTS、单词增删查
├── content/          # 内容脚本 — 文本选取、弹窗、高亮
│   ├── index.ts      # 入口
│   ├── selector.ts   # 文本选取与触发模式
│   ├── popup.ts      # 页面内弹窗/侧栏渲染
│   └── highlight.ts  # 单词高亮与滚动定位
├── popup/            # 浏览器弹窗（Vue 应用）
│   └── components/   # WordBook、Settings、LlmConfig 等
├── shared/           # 共享类型、常量、存储、消息定义
└── themes/           # CSS 主题（浅色、深色、侧栏）
```

## 许可证

MIT
