<template>
  <div class="wc-wordbook">
    <div class="wc-wordbook-toolbar">
      <input
        v-model="query"
        class="wc-search"
        type="text"
        placeholder="搜索单词..."
        @input="onSearch"
      />
      <div class="wc-group-toggle">
        <button
          class="wc-toggle-btn"
          :class="{ 'wc-toggle-active': groupBy === 'day' }"
          @click="groupBy = 'day'; resetAndLoad()"
        >按天</button>
        <button
          class="wc-toggle-btn"
          :class="{ 'wc-toggle-active': groupBy === 'month' }"
          @click="groupBy = 'month'; resetAndLoad()"
        >按月</button>
      </div>
    </div>
    <div class="wc-wordbook-actions">
      <button class="wc-action-btn" @click="onExport">导出</button>
      <button class="wc-action-btn" @click="onImport">导入</button>
      <input
        ref="fileInput"
        type="file"
        accept=".json"
        style="display: none"
        @change="onFileSelected"
      />
    </div>
    <div class="wc-wordbook-list" @scroll="onScroll">
      <WordGroup
        v-for="(group, index) in groups"
        :key="group.title"
        :group-title="group.title"
        :words="group.words"
        :default-expanded="index === 0"
        @removed="resetAndLoad"
      />
      <div v-if="loading" class="wc-loading">加载中...</div>
      <div v-if="!loading && words.length === 0" class="wc-empty">暂无单词</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { WordRecord } from '../../shared/types'
import { PAGE_SIZE } from '../../shared/constants'
import WordGroup from './WordGroup.vue'

const words = ref<WordRecord[]>([])
const query = ref('')
const groupBy = ref<'day' | 'month'>('day')
const page = ref(0)
const total = ref(0)
const loading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

function formatDate(timestamp: number, mode: 'day' | 'month'): string {
  const d = new Date(timestamp)
  if (mode === 'day') {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
}

const groups = computed(() => {
  const map = new Map<string, WordRecord[]>()
  for (const w of words.value) {
    const key = formatDate(w.createdAt, groupBy.value)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(w)
  }
  const entries: { title: string; words: WordRecord[] }[] = []
  for (const [title, ws] of map) {
    entries.push({ title, words: ws })
  }
  return entries
})

async function fetchWords() {
  loading.value = true
  try {
    const msg: any = { type: 'getWords', page: page.value, pageSize: PAGE_SIZE }
    if (query.value) msg.query = query.value
    const resp: any = await chrome.runtime.sendMessage(msg)
    if (resp?.words) {
      if (page.value === 1) {
        words.value = resp.words
      } else {
        words.value.push(...resp.words)
      }
      total.value = resp.total
    }
  } finally {
    loading.value = false
  }
}

function resetAndLoad() {
  page.value = 0
  words.value = []
  fetchWords()
}

let searchTimer: ReturnType<typeof setTimeout>
function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(resetAndLoad, 300)
}

function onScroll(e: Event) {
  const el = e.target as HTMLElement
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {
    if (words.value.length < total.value && !loading.value) {
      page.value++
      fetchWords()
    }
  }
}

async function onExport() {
  const resp: any = await chrome.runtime.sendMessage({ type: 'exportData' })
  if (resp?.data) {
    const blob = new Blob([resp.data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wordcatch-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }
}

function onImport() {
  fileInput.value?.click()
}

async function onFileSelected(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const text = await file.text()
  await chrome.runtime.sendMessage({ type: 'importData', data: text })
  input.value = ''
  resetAndLoad()
}

onMounted(resetAndLoad)
</script>

<style scoped>
.wc-wordbook {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.wc-wordbook-toolbar {
  padding: 8px 12px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.wc-search {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  outline: none;
}

.wc-search:focus {
  border-color: #1a73e8;
}

.wc-group-toggle {
  display: flex;
  gap: 4px;
}

.wc-toggle-btn {
  padding: 4px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  font-size: 12px;
  cursor: pointer;
  color: #666;
}

.wc-toggle-active {
  background: #1a73e8;
  color: #fff;
  border-color: #1a73e8;
}

.wc-wordbook-actions {
  padding: 0 12px 8px;
  display: flex;
  gap: 8px;
}

.wc-action-btn {
  padding: 4px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  font-size: 12px;
  cursor: pointer;
  color: #333;
}

.wc-action-btn:hover {
  background: #f5f5f5;
}

.wc-wordbook-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px 12px;
}

.wc-loading,
.wc-empty {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 13px;
}
</style>
