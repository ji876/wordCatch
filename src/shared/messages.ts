import type { WordTranslation, SentenceTranslation, UserSettings, WordRecord, LlmConfig } from './types'

export type MessageType =
  | { type: 'translate'; text: string; isWord: boolean; sourceLang: string; targetLang: string }
  | { type: 'translateResult'; result: WordTranslation | SentenceTranslation; isWord: boolean; error?: string }
  | { type: 'tts'; text: string; config: UserSettings['tts'] }
  | { type: 'testConnection'; config: LlmConfig }
  | { type: 'testConnectionResult'; success: boolean; error?: string }
  | { type: 'addWord'; record: Omit<WordRecord, 'id' | 'createdAt'> }
  | { type: 'removeWord'; id: string }
  | { type: 'getWords'; page: number; pageSize: number; query?: string }
  | { type: 'getWordsResult'; words: WordRecord[]; total: number }
  | { type: 'getSettings' }
  | { type: 'getSettingsResult'; settings: UserSettings }
  | { type: 'saveSettings'; settings: UserSettings }
  | { type: 'exportData' }
  | { type: 'exportDataResult'; data: string }
  | { type: 'importData'; data: string }
  | { type: 'importDataResult'; success: boolean }
  | { type: 'getWordById'; id: string }
  | { type: 'getWordByIdResult'; word: WordRecord | null }
