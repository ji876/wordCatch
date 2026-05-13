import type { UserSettings } from './types'

export const LANGUAGES = [
  { code: 'en', name: '英语' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日语' },
  { code: 'ko', name: '韩语' },
  { code: 'fr', name: '法语' },
  { code: 'de', name: '德语' },
  { code: 'es', name: '西班牙语' },
  { code: 'ru', name: '俄语' },
] as const

export const DEFAULT_SETTINGS: UserSettings = {
  triggerMode: 'icon',
  shortcut: 'Alt+T',
  theme: 'light',
  sourceLang: 'en',
  targetLang: 'zh',
  llm: {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
  },
  tts: {
    mode: 'browser',
    llm: {
      baseUrl: 'https://api.openai.com/v1',
      apiKey: '',
      model: 'gpt-4o-mini',
      voice: 'alloy',
    },
  },
}

export const POPUP_GAP = 15
export const PAGE_SIZE = 50
