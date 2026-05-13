import type { WordRecord, UserSettings } from './types'
import { DEFAULT_SETTINGS, PAGE_SIZE } from './constants'

const WORDS_KEY = 'wordcatch_words'
const SETTINGS_KEY = 'wordcatch_settings'

function getStorage(): chrome.storage.LocalStorageArea {
  return chrome.storage.local
}

export async function getSettings(): Promise<UserSettings> {
  const result = await getStorage().get(SETTINGS_KEY)
  return (result[SETTINGS_KEY] as UserSettings | undefined) || { ...DEFAULT_SETTINGS }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await getStorage().set({ [SETTINGS_KEY]: settings })
}

export async function getAllWords(): Promise<WordRecord[]> {
  const result = await getStorage().get(WORDS_KEY)
  return (result[WORDS_KEY] as WordRecord[] | undefined) || []
}

async function saveAllWords(words: WordRecord[]): Promise<void> {
  await getStorage().set({ [WORDS_KEY]: words })
}

export async function addWord(record: Omit<WordRecord, 'id' | 'createdAt'>): Promise<WordRecord> {
  const words = await getAllWords()
  const newRecord: WordRecord = {
    ...record,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  }
  words.unshift(newRecord)
  await saveAllWords(words)
  return newRecord
}

export async function removeWord(id: string): Promise<void> {
  const words = await getAllWords()
  const filtered = words.filter(w => w.id !== id)
  await saveAllWords(filtered)
}

export async function getWordsPage(
  page: number,
  pageSize: number = PAGE_SIZE,
  query?: string
): Promise<{ words: WordRecord[]; total: number }> {
  let words = await getAllWords()
  if (query) {
    const q = query.toLowerCase()
    words = words.filter(w =>
      w.word.toLowerCase().includes(q) ||
      w.translation.toLowerCase().includes(q) ||
      w.sentence.toLowerCase().includes(q)
    )
  }
  const total = words.length
  const start = page * pageSize
  const end = start + pageSize
  return { words: words.slice(start, end), total }
}

export async function getWordById(id: string): Promise<WordRecord | null> {
  const words = await getAllWords()
  return words.find(w => w.id === id) || null
}

export async function exportAllData(): Promise<string> {
  const [settings, words] = await Promise.all([getSettings(), getAllWords()])
  return JSON.stringify({ settings, words }, null, 2)
}

export async function importData(jsonStr: string): Promise<boolean> {
  try {
    const data = JSON.parse(jsonStr)
    if (data.settings) {
      await saveSettings(data.settings)
    }
    if (Array.isArray(data.words)) {
      const existing = await getAllWords()
      const existingIds = new Set(existing.map(w => w.id))
      const newWords = data.words.filter((w: WordRecord) => !existingIds.has(w.id))
      await saveAllWords([...newWords, ...existing])
    }
    return true
  } catch {
    return false
  }
}
