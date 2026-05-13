import type { UserSettings, WordTranslation, SentenceTranslation } from '../shared/types'
import { initSelector } from './selector'
import { showPopup, closePopup } from './popup'
import { initHighlight } from './highlight'

async function getContentSettings(): Promise<UserSettings> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'getSettings' }, (response) => {
      if (response?.settings) {
        resolve(response.settings)
      } else {
        resolve({
          triggerMode: 'icon',
          shortcut: 'Alt+T',
          theme: 'light',
          sourceLang: 'en',
          targetLang: 'zh',
          llm: { baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini' },
          tts: { mode: 'browser', llm: { baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini', voice: 'alloy' } },
        })
      }
    })
  })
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

  chrome.runtime.sendMessage(
    {
      type: 'translate',
      text,
      isWord,
      sourceLang: settings.sourceLang,
      targetLang: settings.targetLang,
    },
    (response) => {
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
