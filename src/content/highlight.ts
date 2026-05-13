const HIGHLIGHT_CLASS = 'wordcatch-highlight'

function injectHighlightStyles(): void {
  const existing = document.getElementById('wordcatch-highlight-styles')
  if (existing) return

  const style = document.createElement('style')
  style.id = 'wordcatch-highlight-styles'
  style.textContent = `
    .${HIGHLIGHT_CLASS} {
      background-color: #fff3cd;
      border-radius: 2px;
      padding: 0 1px;
      transition: background-color 1s ease;
    }
    .${HIGHLIGHT_CLASS}.wordcatch-highlight-fade {
      background-color: #fff8e1;
    }
  `
  document.head.appendChild(style)
}

function highlightTextNode(textNode: Text, offset: number, length: number): HTMLSpanElement | null {
  try {
    const fullText = textNode.textContent || ''
    if (offset < 0 || offset + length > fullText.length) return null

    const range = document.createRange()
    range.setStart(textNode, offset)
    range.setEnd(textNode, offset + length)

    const span = document.createElement('span')
    span.className = HIGHLIGHT_CLASS
    range.surroundContents(span)

    setTimeout(() => {
      span.classList.add('wordcatch-highlight-fade')
    }, 3000)

    return span
  } catch {
    return null
  }
}

function findTextNodeByXPath(xpath: string): Text | null {
  try {
    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    )
    const node = result.singleNodeValue
    if (node && node.nodeType === Node.TEXT_NODE) {
      return node as Text
    }
    return null
  } catch {
    return null
  }
}

export function initHighlight(): void {
  const hash = window.location.hash
  const match = hash.match(/#wordcatch-id=(.+)/)
  if (!match) return

  const wordId = match[1]

  injectHighlightStyles()

  chrome.runtime.sendMessage({ type: 'getWordById', id: wordId }, (response) => {
    if (!response?.word) return

    const record = response.word
    const textNode = findTextNodeByXPath(record.xpath)
    if (!textNode) return

    const word = record.word
    const text = textNode.textContent || ''
    const idx = text.indexOf(word, Math.max(0, record.offset - 5))
    if (idx === -1) return

    const span = highlightTextNode(textNode, idx, word.length)
    if (span) {
      span.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  })
}
