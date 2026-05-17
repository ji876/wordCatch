# WordCatch

A browser extension for catching and collecting words while browsing. Select any word or sentence on a webpage to get instant translation powered by LLM, and automatically save it to your word book for review.

## Features

- **Instant Translation** — Select text on any webpage, get word definitions (phonetic, part of speech, meanings, examples) or sentence translations
- **Word Book** — Automatically collects looked-up words with context (source sentence, page URL), supports search, grouping by day/month, export/import
- **Multiple Trigger Modes** — Auto translate on selection, click icon to translate, or use keyboard shortcut (default `Alt+T`)
- **LLM Powered** — Supports any OpenAI-compatible API (OpenAI, DeepSeek, Qwen, etc.) for translation and TTS
- **TTS** — Browser built-in speech synthesis or LLM-based TTS (OpenAI-compatible `/audio/speech` endpoint)
- **Themes** — Light, dark, or sidebar display mode
- **Highlight & Navigate** — Click a word in the word book to jump back to the original page and highlight the word in context
- **Multi-language** — Supports English, Chinese, Japanese, Korean, French, German, Spanish, Russian

## Installation

### Development

```bash
npm install
npm run dev
```

Load the `dist` directory as an unpacked extension in Chrome (`chrome://extensions` → Developer mode → Load unpacked).

### Build

```bash
npm run build
```

The production build will be in the `dist` directory.

## Usage

1. Click the WordCatch icon in the browser toolbar to open the popup
2. Go to **Settings** tab and configure your LLM API (base URL, API key, model)
3. Select text on any webpage:
   - **Word** — Shows phonetic, definitions, example sentence; auto-saves to word book
   - **Sentence** — Shows translation in popup
4. Open the popup → **Word Book** tab to review, search, export, or import words

## Tech Stack

- **Vue 3** + TypeScript
- **Vite** + [@crxjs/vite-plugin](https://github.com/nicedoc/vite-plugin-crx) (Chrome Extension Manifest V3)
- **Chrome Extensions API** (storage, activeTab, background service worker)

## Project Structure

```
public/
└── icons/            # Extension icons (16px, 48px, 128px)
src/
├── background/       # Service worker — LLM translation, TTS, word CRUD
├── content/          # Content scripts — text selection, popup, highlight
│   ├── index.ts      # Entry point
│   ├── selector.ts   # Text selection & trigger modes
│   ├── popup.ts      # In-page popup/sidebar rendering
│   └── highlight.ts  # Word highlight & scroll-to
├── popup/            # Browser action popup (Vue app)
│   └── components/   # WordBook, Settings, LlmConfig, etc.
├── shared/           # Shared types, constants, storage, messages
└── themes/           # CSS themes (light, dark, sidebar)
```

## License

MIT
