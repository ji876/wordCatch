import type { MessageType } from '../shared/messages'
import type { LlmConfig, WordTranslation, SentenceTranslation, UserSettings } from '../shared/types'
import { LANGUAGES } from '../shared/constants'
import {
  getSettings,
  saveSettings,
  addWord,
  removeWord,
  getWordsPage,
  getWordById,
  exportAllData,
  importData,
} from '../shared/storage'

function isWord(text: string): boolean {
  return /^[\w\u00C0-\u024F]+(-[\w\u00C0-\u024F]+)*$/.test(text)
}

function getLangName(code: string): string {
  const lang = LANGUAGES.find(l => l.code === code)
  return lang ? lang.name : code
}

function buildApiUrl(baseUrl: string, path: string): string {
  let base = baseUrl.replace(/\/+$/, '')
  if (!base.endsWith('/v1')) {
    base += '/v1'
  }
  return `${base}${path}`
}

async function callLlm(prompt: string, config: LlmConfig, maxTokens?: number, noThinking?: boolean): Promise<string> {
  const url = buildApiUrl(config.baseUrl, '/chat/completions')
  const messages: Array<{ role: string; content: string }> = []
  if (noThinking) {
    messages.push({ role: 'system', content: 'Do not think or reason. Output the answer directly with no explanation.' })
  }
  messages.push({ role: 'user', content: prompt })
  const body: Record<string, unknown> = {
    model: config.model,
    messages,
    temperature: 0.3,
  }
  if (maxTokens !== undefined) {
    body.max_tokens = maxTokens
  }
  const modelLower = config.model.toLowerCase()
  if (modelLower.includes('deepseek')) {
    body.extra_body = { enable_thinking: false }
  } else if (
    modelLower.includes('qwen') ||
    modelLower.includes('minimax')
  ) {
    body.enable_thinking = false
  }
  console.log('[WordCatch BG] LLM request body:', JSON.stringify(body, null, 2))
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    throw new Error(`LLM request failed: ${res.status} ${res.statusText}`)
  }
  const data = await res.json()
  console.log('[WordCatch BG] LLM response:', JSON.stringify(data, null, 2))
  return data.choices?.[0]?.message?.content?.trim() ?? ''
}

async function translateWord(
  text: string,
  sourceLang: string,
  targetLang: string,
  config: LlmConfig
): Promise<WordTranslation> {
  const srcName = getLangName(sourceLang)
  const tgtName = getLangName(targetLang)
  const prompt = `Translate ${srcName} word "${text}" to ${tgtName}. Return JSON only:
{"p":"phonetic","d":[{"pos":"n","m":["meaning1"]}],"e":{"s":"example sentence","t":"translation"}}`

  const raw = await callLlm(prompt, config)
  const jsonMatch = raw.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Failed to parse word translation response')
  }
  const parsed = JSON.parse(jsonMatch[0])
  return {
    phonetic: parsed.p || '',
    definitions: (parsed.d || []).map((d: any) => ({
      pos: d.pos || '',
      meanings: Array.isArray(d.m) ? d.m : [],
    })),
    example: {
      source: parsed.e?.s || '',
      target: parsed.e?.t || '',
    },
  }
}

async function translateSentence(
  text: string,
  sourceLang: string,
  targetLang: string,
  config: LlmConfig
): Promise<SentenceTranslation> {
  const srcName = getLangName(sourceLang)
  const tgtName = getLangName(targetLang)
  const prompt = `Translate to ${tgtName}, output translation only:\n${text}`

  const translated = await callLlm(prompt, config)
  return { original: text, translated }
}

async function handleTts(
  text: string,
  ttsConfig: { mode: 'browser' | 'llm'; llm: LlmConfig }
): Promise<{ mode: 'browser' } | { mode: 'llm'; audioUrl: string }> {
  if (ttsConfig.mode === 'browser') {
    return { mode: 'browser' }
  }

  const config = ttsConfig.llm
  const url = buildApiUrl(config.baseUrl, '/audio/speech')
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      voice: config.voice || 'alloy',
      input: text,
    }),
  })
  if (!res.ok) {
    throw new Error(`TTS request failed: ${res.status} ${res.statusText}`)
  }
  const blob = await res.blob()
  const audioUrl = URL.createObjectURL(blob)
  return { mode: 'llm', audioUrl }
}

chrome.runtime.onMessage.addListener(
  (message: MessageType, _sender, sendResponse) => {
    console.log('[WordCatch BG] Received message:', message.type)
    const handleMessage = async () => {
      try {
        switch (message.type) {
          case 'translate': {
            const settings = await getSettings()
            const word = isWord(message.text)
            if (word) {
              const result = await translateWord(
                message.text,
                message.sourceLang,
                message.targetLang,
                settings.llm
              )
              sendResponse({ type: 'translateResult', result, isWord: true })
            } else {
              const result = await translateSentence(
                message.text,
                message.sourceLang,
                message.targetLang,
                settings.llm
              )
              sendResponse({ type: 'translateResult', result, isWord: false })
            }
            break
          }

          case 'tts': {
            const result = await handleTts(message.text, message.config)
            sendResponse({ type: 'tts', ...result })
            break
          }

          case 'testConnection': {
            try {
              await callLlm('Hi', message.config, 1)
              sendResponse({ type: 'testConnectionResult', success: true })
            } catch (err: any) {
              sendResponse({ type: 'testConnectionResult', success: false, error: err.message || 'Unknown error' })
            }
            break
          }

          case 'addWord': {
            const record = await addWord(message.record)
            sendResponse({ type: 'addWord', record })
            break
          }

          case 'removeWord': {
            await removeWord(message.id)
            sendResponse({ type: 'removeWord', id: message.id })
            break
          }

          case 'getWords': {
            const result = await getWordsPage(message.page, message.pageSize, message.query)
            sendResponse({ type: 'getWordsResult', words: result.words, total: result.total })
            break
          }

          case 'getWordById': {
            const word = await getWordById(message.id)
            sendResponse({ type: 'getWordByIdResult', word })
            break
          }

          case 'getSettings': {
            const settings = await getSettings()
            sendResponse({ type: 'getSettingsResult', settings })
            break
          }

          case 'saveSettings': {
            await saveSettings(message.settings)
            sendResponse({ type: 'saveSettings', success: true })
            break
          }

          case 'exportData': {
            const data = await exportAllData()
            sendResponse({ type: 'exportDataResult', data })
            break
          }

          case 'importData': {
            const success = await importData(message.data)
            sendResponse({ type: 'importDataResult', success })
            break
          }

          default:
            sendResponse({ error: 'Unknown message type' })
        }
      } catch (err: any) {
        sendResponse({ error: err.message || 'Unknown error' })
      }
    }

    handleMessage()
    return true
  }
)
