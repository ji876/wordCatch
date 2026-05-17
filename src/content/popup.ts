import type { UserSettings, WordTranslation, SentenceTranslation } from '../shared/types'
import { POPUP_GAP } from '../shared/constants'

let popupEl: HTMLDivElement | null = null
let sidebarEl: HTMLDivElement | null = null

function pronounce(text: string, settings: UserSettings): void {
  if (settings.tts.mode === 'browser') {
    const utterance = new SpeechSynthesisUtterance(text)
    speechSynthesis.speak(utterance)
  } else {
    chrome.runtime.sendMessage({ type: 'tts', text, config: settings.tts }, (response) => {
      if (response?.mode === 'llm' && response.audioUrl) {
        const audio = new Audio(response.audioUrl)
        audio.play()
      }
    })
  }
}

function addWordToBook(word: string, sentence: string, xpath: string, offset: number): void {
  chrome.runtime.sendMessage({
    type: 'addWord',
    record: { word, translation: '', sentence, url: window.location.href, xpath, offset },
  })
}

function removeWordFromBook(word: string): void {
  chrome.runtime.sendMessage({ type: 'getWords', page: 0, pageSize: 1, query: word }, (response) => {
    if (response?.words?.length) {
      chrome.runtime.sendMessage({ type: 'removeWord', id: response.words[0].id })
    }
  })
}

function injectStyles(): HTMLStyleElement {
  const existing = document.getElementById('wordcatch-popup-styles')
  if (existing) return existing as HTMLStyleElement

  const style = document.createElement('style')
  style.id = 'wordcatch-popup-styles'
  style.textContent = `
    #wordcatch-popup {
      position: absolute;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
      padding: 12px 16px;
      max-width: 360px;
      min-width: 200px;
      word-break: break-word;
    }
    #wordcatch-popup.wordcatch-light {
      background: #ffffff;
      color: #333333;
      border: 1px solid #e0e0e0;
    }
    #wordcatch-popup.wordcatch-dark {
      background: #1a1a1a;
      color: #e0e0e0;
      border: 1px solid #333333;
    }
    .wordcatch-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    .wordcatch-word {
      font-weight: 700;
      font-size: 16px;
      margin-right: 8px;
    }
    .wordcatch-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .wordcatch-btn {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 16px;
      padding: 2px 4px;
      border-radius: 4px;
      line-height: 1;
    }
    .wordcatch-light .wordcatch-btn:hover { background: #f0f0f0; }
    .wordcatch-dark .wordcatch-btn:hover { background: #333333; }
    .wordcatch-phonetic-pos {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 13px;
    }
    .wordcatch-phonetic { color: #888; }
    .wordcatch-pos {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 12px;
      font-style: italic;
    }
    .wordcatch-light .wordcatch-pos { background: #e8f0fe; color: #1a73e8; }
    .wordcatch-dark .wordcatch-pos { background: #2a3a5c; color: #8ab4f8; }
    .wordcatch-definitions { margin-bottom: 8px; }
    .wordcatch-def-item { margin-bottom: 4px; }
    .wordcatch-def-pos { font-weight: 600; font-size: 13px; }
    .wordcatch-def-meaning { margin-left: 8px; font-size: 13px; }
    .wordcatch-example {
      padding: 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    .wordcatch-light .wordcatch-example { background: #f8f9fa; }
    .wordcatch-dark .wordcatch-example { background: #252525; }
    .wordcatch-example-source { margin-bottom: 4px; }
    .wordcatch-example-target { color: #888; }
    .wordcatch-sentence-original {
      font-size: 12px;
      color: #888;
      margin-bottom: 6px;
    }
    .wordcatch-sentence-translation {
      font-size: 14px;
      margin-bottom: 6px;
    }
    .wordcatch-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 16px;
      color: #888;
      font-size: 13px;
    }
    .wordcatch-spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #ddd;
      border-top-color: #1a73e8;
      border-radius: 50%;
      animation: wordcatch-spin 0.6s linear infinite;
    }
    .wordcatch-dark .wordcatch-spinner {
      border-color: #444;
      border-top-color: #8ab4f8;
    }
    @keyframes wordcatch-spin {
      to { transform: rotate(360deg); }
    }
    .wordcatch-error {
      color: #d93025;
      font-size: 13px;
    }
    #wordcatch-sidebar {
      position: fixed;
      top: 0;
      right: 0;
      width: 280px;
      height: 100vh;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      padding: 16px;
      overflow-y: auto;
      box-shadow: -2px 0 8px rgba(0,0,0,0.1);
    }
    #wordcatch-sidebar.wordcatch-light {
      background: #ffffff;
      color: #333333;
      border-left: 1px solid #e0e0e0;
    }
    #wordcatch-sidebar.wordcatch-dark {
      background: #1a1a1a;
      color: #e0e0e0;
      border-left: 1px solid #333333;
    }
    .wordcatch-sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e0e0e0;
    }
    .wordcatch-dark .wordcatch-sidebar-header { border-bottom-color: #333; }
    .wordcatch-sidebar-title { font-weight: 700; font-size: 16px; }
  `
  document.head.appendChild(style)
  return style
}

function renderWordPopup(
  popup: HTMLDivElement,
  result: WordTranslation,
  theme: string,
  settings: UserSettings,
  wordRecord?: { word: string; sentence: string; url: string; xpath: string; offset: number }
): void {
  const themeClass = `wordcatch-${theme}`
  popup.className = themeClass

  let html = `<div class="wordcatch-header">
    <span class="wordcatch-word">${escapeHtml(wordRecord?.word || result.phonetic)}</span>
    <span class="wordcatch-actions">
      <button class="wordcatch-btn wordcatch-pronounce-btn" title="Pronounce">🔊</button>
      <button class="wordcatch-btn wordcatch-remove-btn" title="Remove from word book">✕</button>
    </span>
  </div>`

  if (result.phonetic) {
    html += `<div class="wordcatch-phonetic-pos">
      <span class="wordcatch-phonetic">/${escapeHtml(result.phonetic)}/</span>
    </div>`
  }

  if (result.definitions.length) {
    html += `<div class="wordcatch-definitions">`
    for (const def of result.definitions) {
      html += `<div class="wordcatch-def-item">
        <span class="wordcatch-def-pos">${escapeHtml(def.pos)}</span>
        <span class="wordcatch-def-meaning">${def.meanings.map(m => escapeHtml(m)).join('; ')}</span>
      </div>`
    }
    html += `</div>`
  }

  if (result.example.source) {
    html += `<div class="wordcatch-example">
      <div class="wordcatch-example-source">${escapeHtml(result.example.source)}</div>
      <div class="wordcatch-example-target">${escapeHtml(result.example.target)}</div>
    </div>`
  }

  popup.innerHTML = html

  popup.querySelector('.wordcatch-pronounce-btn')?.addEventListener('click', () => {
    pronounce(wordRecord?.word || '', settings)
  })
  popup.querySelector('.wordcatch-remove-btn')?.addEventListener('click', () => {
    if (wordRecord?.word) removeWordFromBook(wordRecord.word)
    closePopup()
  })

  if (wordRecord?.word) {
    const translationStr = result.definitions.map(d => `${d.pos}: ${d.meanings.join('; ')}`).join('\n')
    chrome.runtime.sendMessage({
      type: 'addWord',
      record: {
        word: wordRecord.word,
        translation: translationStr,
        sentence: wordRecord.sentence,
        url: wordRecord.url,
        xpath: wordRecord.xpath,
        offset: wordRecord.offset,
      },
    })
  }
}

function renderSentencePopup(
  popup: HTMLDivElement,
  result: SentenceTranslation,
  theme: string,
  settings: UserSettings
): void {
  const themeClass = `wordcatch-${theme}`
  popup.className = themeClass

  popup.innerHTML = `
    <div class="wordcatch-sentence-original">${escapeHtml(result.original)}</div>
    <div class="wordcatch-sentence-translation">${escapeHtml(result.translated)}</div>
    <span class="wordcatch-actions">
      <button class="wordcatch-btn wordcatch-pronounce-btn" title="Read aloud">🔊</button>
    </span>
  `

  popup.querySelector('.wordcatch-pronounce-btn')?.addEventListener('click', () => {
    pronounce(result.original, settings)
  })
}

function renderSidebarContent(
  sidebar: HTMLDivElement,
  result: WordTranslation | SentenceTranslation,
  isWord: boolean,
  theme: string,
  settings: UserSettings,
  wordRecord?: { word: string; sentence: string; url: string; xpath: string; offset: number }
): void {
  const themeClass = `wordcatch-${theme}`
  sidebar.className = themeClass

  const word = wordRecord?.word || (isWord ? '' : (result as SentenceTranslation).original)

  let html = `<div class="wordcatch-sidebar-header">
    <span class="wordcatch-sidebar-title">WordCatch</span>
    <span class="wordcatch-actions">
      <button class="wordcatch-btn wordcatch-pronounce-btn" title="Pronounce">🔊</button>
      <button class="wordcatch-btn wordcatch-remove-btn" title="Close">✕</button>
    </span>
  </div>`

  if (isWord) {
    const wt = result as WordTranslation
    if (word) {
      html += `<div class="wordcatch-word">${escapeHtml(word)}</div>`
    }
    if (wt.phonetic) {
      html += `<div class="wordcatch-phonetic-pos">
        <span class="wordcatch-phonetic">/${escapeHtml(wt.phonetic)}/</span>
      </div>`
    }
    if (wt.definitions.length) {
      html += `<div class="wordcatch-definitions">`
      for (const def of wt.definitions) {
        html += `<div class="wordcatch-def-item">
          <span class="wordcatch-def-pos">${escapeHtml(def.pos)}</span>
          <span class="wordcatch-def-meaning">${def.meanings.map(m => escapeHtml(m)).join('; ')}</span>
        </div>`
      }
      html += `</div>`
    }
    if (wt.example.source) {
      html += `<div class="wordcatch-example">
        <div class="wordcatch-example-source">${escapeHtml(wt.example.source)}</div>
        <div class="wordcatch-example-target">${escapeHtml(wt.example.target)}</div>
      </div>`
    }
  } else {
    const st = result as SentenceTranslation
    html += `<div class="wordcatch-sentence-original">${escapeHtml(st.original)}</div>
      <div class="wordcatch-sentence-translation">${escapeHtml(st.translated)}</div>`
  }

  sidebar.innerHTML = html

  sidebar.querySelector('.wordcatch-pronounce-btn')?.addEventListener('click', () => {
    pronounce(word || (result as SentenceTranslation).original, settings)
  })
  sidebar.querySelector('.wordcatch-remove-btn')?.addEventListener('click', () => {
    closePopup()
  })

  if (isWord && wordRecord?.word) {
    const wt = result as WordTranslation
    const translationStr = wt.definitions.map(d => `${d.pos}: ${d.meanings.join('; ')}`).join('\n')
    chrome.runtime.sendMessage({
      type: 'addWord',
      record: {
        word: wordRecord.word,
        translation: translationStr,
        sentence: wordRecord.sentence,
        url: wordRecord.url,
        xpath: wordRecord.xpath,
        offset: wordRecord.offset,
      },
    })
  }
}

function positionPopup(popup: HTMLDivElement, rect: DOMRect): void {
  document.body.appendChild(popup)
  const popupHeight = popup.offsetHeight
  const popupWidth = popup.offsetWidth

  let top: number
  if (rect.top - popupHeight - POPUP_GAP >= 0) {
    top = rect.top + window.scrollY - popupHeight - POPUP_GAP
  } else {
    top = rect.bottom + window.scrollY + POPUP_GAP
  }

  let left = rect.left + window.scrollX + (rect.width / 2) - (popupWidth / 2)
  left = Math.max(8, Math.min(left, window.innerWidth - popupWidth - 8))

  popup.style.top = `${top}px`
  popup.style.left = `${left}px`
}

function escapeHtml(str: string): string {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

function renderLoadingPopup(
  popup: HTMLDivElement,
  text: string,
  theme: string,
  _settings: UserSettings
): void {  const themeClass = `wordcatch-${theme}`
  popup.className = themeClass

  popup.innerHTML = `
    <div class="wordcatch-header">
      <span class="wordcatch-word">${escapeHtml(text)}</span>
    </div>
    <div class="wordcatch-loading">
      <span class="wordcatch-spinner"></span>
      <span>翻译中...</span>
    </div>
  `
}

function renderSidebarLoading(
  sidebar: HTMLDivElement,
  text: string,
  theme: string,
  _settings: UserSettings
): void {
  const themeClass = `wordcatch-${theme}`
  sidebar.className = themeClass

  sidebar.innerHTML = `
    <div class="wordcatch-sidebar-header">
      <span class="wordcatch-sidebar-title">WordCatch</span>
      <span class="wordcatch-actions">
        <button class="wordcatch-btn wordcatch-remove-btn" title="Close">✕</button>
      </span>
    </div>
    <div class="wordcatch-word">${escapeHtml(text)}</div>
    <div class="wordcatch-loading">
      <span class="wordcatch-spinner"></span>
      <span>翻译中...</span>
    </div>
  `

  sidebar.querySelector('.wordcatch-remove-btn')?.addEventListener('click', () => {
    closePopup()
  })
}

function onDocumentClick(e: MouseEvent): void {
  const target = e.target as HTMLElement
  if (popupEl && !popupEl.contains(target) && target.id !== 'wordcatch-select-icon') {
    closePopup()
  }
}

export function showPopup(
  result: WordTranslation | SentenceTranslation,
  isWord: boolean,
  rect: DOMRect,
  settings: UserSettings,
  wordRecord?: { word: string; sentence: string; url: string; xpath: string; offset: number },
  loading?: boolean,
  loadingText?: string
): void {
  closePopup()
  injectStyles()

  if (settings.theme === 'sidebar') {
    sidebarEl = document.createElement('div')
    sidebarEl.id = 'wordcatch-sidebar'
    if (loading) {
      renderSidebarLoading(sidebarEl, loadingText || '', 'light', settings)
    } else {
      renderSidebarContent(sidebarEl, result, isWord, 'light', settings, wordRecord)
    }
    document.body.appendChild(sidebarEl)
    document.body.style.marginRight = `${280}px`
    return
  }

  popupEl = document.createElement('div')
  popupEl.id = 'wordcatch-popup'

  if (loading) {
    renderLoadingPopup(popupEl, loadingText || '', settings.theme, settings)
  } else if (isWord) {
    renderWordPopup(popupEl, result as WordTranslation, settings.theme, settings, wordRecord)
  } else {
    renderSentencePopup(popupEl, result as SentenceTranslation, settings.theme, settings)
  }

  positionPopup(popupEl, rect)

  setTimeout(() => {
    document.addEventListener('mousedown', onDocumentClick)
  }, 100)
}

export function closePopup(): void {
  if (popupEl) {
    popupEl.remove()
    popupEl = null
    document.removeEventListener('mousedown', onDocumentClick)
  }
  if (sidebarEl) {
    sidebarEl.remove()
    sidebarEl = null
    document.body.style.marginRight = ''
  }
}
