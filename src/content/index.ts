import type { UserSettings, WordTranslation, SentenceTranslation } from '../shared/types'
import { DEFAULT_SETTINGS } from '../shared/constants'
import { initSelector } from './selector'
import { showPopup, closePopup } from './popup'
import { initHighlight } from './highlight'

const SETTINGS_KEY = 'wordcatch_settings'

async function getContentSettings(): Promise<UserSettings> {
  try {
    const result = await chrome.storage.local.get(SETTINGS_KEY)
    return (result[SETTINGS_KEY] as UserSettings | undefined) || { ...DEFAULT_SETTINGS }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

function requestTranslation(
  text: string,
  isWord: boolean,
  sentence: string,
  xpath: string,
  offset: number,
  rect: DOMRect,
  settings: UserSettings
): void {
  closePopup()

  showPopup(
    { original: text, translated: '' } as SentenceTranslation,
    isWord,
    rect,
    settings,
    undefined,
    true,
    text
  )

  console.log('[WordCatch] Sending translate request:', text)

  chrome.runtime.sendMessage(
    {
      type: 'translate',
      text,
      isWord,
      sourceLang: settings.sourceLang,
      targetLang: settings.targetLang,
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error('[WordCatch] Runtime error:', chrome.runtime.lastError)
        showPopup(
          { original: text, translated: `Error: ${chrome.runtime.lastError.message}` } as SentenceTranslation,
          false,
          rect,
          settings
        )
        return
      }

      console.log('[WordCatch] Translate response:', response)

      if (response?.error) {
        showPopup(
          { original: text, translated: `Error: ${response.error}` } as SentenceTranslation,
          false,
          rect,
          settings
        )
        return
      }

      if (response?.result) {
        const wordRecord = isWord
          ? { word: text, sentence, url: window.location.href, xpath, offset }
          : undefined

        console.log('[WordCatch] isWord:', isWord, 'wordRecord:', wordRecord)

        showPopup(
          response.result as WordTranslation | SentenceTranslation,
          response.isWord ?? isWord,
          rect,
          settings,
          wordRecord
        )
      }
    }
  )
}

async function main(): Promise<void> {
  const settings = await getContentSettings()

  initSelector(settings, (text, isWord, sentence, xpath, offset, rect) => {
    requestTranslation(text, isWord, sentence, xpath, offset, rect, settings)
  })

  initHighlight()

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'settingsUpdated' && message.settings) {
      location.reload()
    }
  })
}

main()
