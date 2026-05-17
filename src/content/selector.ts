import type { UserSettings } from '../shared/types'

const WORD_RE = /^[\w\u00C0-\u024F]+(-[\w\u00C0-\u024F]+)*$/

export function isWord(text: string): boolean {
  return WORD_RE.test(text)
}

function getXPathAndOffset(node: Node, offset: number): { xpath: string; offset: number } {
  if (node.nodeType !== Node.TEXT_NODE) {
    return { xpath: '', offset: 0 }
  }

  const parts: string[] = []
  let current: Node | null = node

  while (current && current !== document) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const el = current as Element
      let index = 1
      let sibling: Element | null = el.previousElementSibling
      while (sibling) {
        if (sibling.tagName === el.tagName) {
          index++
        }
        sibling = sibling.previousElementSibling
      }
      parts.unshift(`${el.tagName.toLowerCase()}[${index}]`)
    }
    current = current.parentNode
  }

  const textParent = node.parentNode as Element
  let textIndex = 1
  let sibling: Node | null = textParent?.firstChild ?? null
  while (sibling && sibling !== node) {
    if (sibling.nodeType === Node.TEXT_NODE) {
      textIndex++
    }
    sibling = sibling.nextSibling
  }

  const xpath = `/${parts.join('/')}/text()[${textIndex}]`
  return { xpath, offset }
}

function extractSentence(textNode: Text, selectedText: string): string {
  const parent = textNode.parentElement
  if (!parent) return selectedText

  const fullText = parent.textContent || ''
  const selectedStart = fullText.indexOf(selectedText)
  if (selectedStart === -1) return selectedText

  let start = selectedStart
  while (start > 0) {
    const ch = fullText[start - 1]
    if ('.!?。！？'.includes(ch)) {
      break
    }
    start--
  }

  let end = selectedStart + selectedText.length
  while (end < fullText.length) {
    const ch = fullText[end]
    if ('.!?。！？'.includes(ch)) {
      end++
      break
    }
    end++
  }

  return fullText.slice(start, end).trim()
}

let iconEl: HTMLDivElement | null = null

function removeIcon(): void {
  if (iconEl) {
    iconEl.remove()
    iconEl = null
  }
}

function showIcon(
  rect: DOMRect,
  onTrigger: () => void
): void {
  removeIcon()
  iconEl = document.createElement('div')
  iconEl.id = 'wordcatch-select-icon'
  Object.assign(iconEl.style, {
    position: 'absolute',
    left: `${rect.left + window.scrollX + rect.width / 2 - 16}px`,
    top: `${rect.top + window.scrollY - 36}px`,
    width: '32px',
    height: '28px',
    background: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234285f4'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E\") center/20px no-repeat",
    backgroundColor: '#fff',
    borderRadius: '4px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    cursor: 'pointer',
    zIndex: '2147483646',
  })
  iconEl.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()
    onTrigger()
  })
  document.body.appendChild(iconEl)
}

function parseShortcut(shortcut: string): { key: string; alt: boolean; ctrl: boolean; shift: boolean; meta: boolean } {
  const parts = shortcut.toLowerCase().split('+').map(p => p.trim())
  return {
    alt: parts.includes('alt'),
    ctrl: parts.includes('ctrl') || parts.includes('control'),
    shift: parts.includes('shift'),
    meta: parts.includes('meta') || parts.includes('cmd'),
    key: parts.filter(p => !['alt', 'ctrl', 'control', 'shift', 'meta', 'cmd'].includes(p))[0] || '',
  }
}

export function initSelector(
  settings: UserSettings,
  onTranslate: (text: string, isWord: boolean, sentence: string, xpath: string, offset: number, rect: DOMRect) => void
): void {
  const shortcutDef = parseShortcut(settings.shortcut)

  interface SelectionData {
    text: string
    isWord: boolean
    sentence: string
    xpath: string
    offset: number
    rect: DOMRect
  }

  function extractSelectionData(): SelectionData | null {
    const selection = window.getSelection()
    if (!selection || selection.isCollapsed) return null

    const text = selection.toString().trim()
    if (!text) return null

    let range: Range
    try {
      range = selection.getRangeAt(0)
    } catch {
      return null
    }

    const rect = range.getBoundingClientRect()
    const textNode = range.startContainer
    const sentence = textNode.nodeType === Node.TEXT_NODE
      ? extractSentence(textNode as Text, text)
      : text
    const { xpath, offset } = textNode.nodeType === Node.TEXT_NODE
      ? getXPathAndOffset(textNode, range.startOffset)
      : { xpath: '', offset: 0 }

    return { text, isWord: isWord(text), sentence, xpath, offset, rect }
  }

  function handleTrigger(): void {
    const data = extractSelectionData()
    if (!data) return
    removeIcon()
    onTranslate(data.text, data.isWord, data.sentence, data.xpath, data.offset, data.rect)
  }

  let cachedSelection: SelectionData | null = null

  function cacheAndTrigger(): void {
    if (cachedSelection) {
      const data = cachedSelection
      cachedSelection = null
      removeIcon()
      onTranslate(data.text, data.isWord, data.sentence, data.xpath, data.offset, data.rect)
      return
    }
    handleTrigger()
  }

  function handleMouseUp(e: MouseEvent): void {
    if (settings.triggerMode === 'shortcut') return
    if ((e.target as HTMLElement)?.closest?.('#wordcatch-popup, #wordcatch-sidebar, #wordcatch-select-icon')) return

    setTimeout(() => {
      const selection = window.getSelection()
      if (!selection || selection.isCollapsed) {
        removeIcon()
        return
      }

      const text = selection.toString().trim()
      if (!text) {
        removeIcon()
        return
      }

      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }

      switch (settings.triggerMode) {
        case 'auto':
          handleTrigger()
          break
        case 'icon':
          cachedSelection = extractSelectionData()
          if (cachedSelection) {
            showIcon(cachedSelection.rect, cacheAndTrigger)
          }
          break
        case 'shortcut':
          break
      }
    }, 10)
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (settings.triggerMode === 'shortcut' || (settings.triggerMode === 'icon')) {
      const keyMatch = e.key.toLowerCase() === shortcutDef.key
      if (keyMatch && e.altKey === shortcutDef.alt && e.ctrlKey === shortcutDef.ctrl && e.shiftKey === shortcutDef.shift && e.metaKey === shortcutDef.meta) {
        const selection = window.getSelection()
        if (selection && !selection.isCollapsed && selection.toString().trim()) {
          e.preventDefault()
          handleTrigger()
        }
      }
    }
  }

  document.addEventListener('mouseup', handleMouseUp)
  document.addEventListener('keydown', handleKeyDown)
}
