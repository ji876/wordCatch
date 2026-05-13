export interface WordRecord {
  id: string
  word: string
  translation: string
  sentence: string
  url: string
  xpath: string
  offset: number
  createdAt: number
}

export interface LlmConfig {
  baseUrl: string
  apiKey: string
  model: string
  voice?: string
}

export interface UserSettings {
  triggerMode: 'auto' | 'icon' | 'shortcut'
  shortcut: string
  theme: 'dark' | 'light' | 'sidebar'
  sourceLang: string
  targetLang: string
  llm: LlmConfig
  tts: {
    mode: 'browser' | 'llm'
    llm: LlmConfig
  }
}

export interface WordTranslation {
  phonetic: string
  definitions: Array<{
    pos: string
    meanings: string[]
  }>
  example: {
    source: string
    target: string
  }
}

export interface SentenceTranslation {
  original: string
  translated: string
}
