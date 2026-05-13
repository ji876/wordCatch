<template>
  <div class="wc-word-item">
    <div class="wc-word-main">
      <span class="wc-word-text">{{ word.word }}</span>
      <span v-if="word.translation" class="wc-word-phonetic">{{ word.translation }}</span>
    </div>
    <div v-if="word.sentence" class="wc-word-sentence">{{ word.sentence }}</div>
    <div class="wc-word-meta">
      <a
        v-if="word.url"
        class="wc-word-url"
        href="#"
        @click.prevent="openUrl"
      >{{ shortUrl }}</a>
      <button class="wc-word-delete" @click="onRemove">删除</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WordRecord } from '../../shared/types'

const props = defineProps<{
  word: WordRecord
}>()

const emit = defineEmits<{
  removed: []
}>()

const shortUrl = computed(() => {
  try {
    const u = new URL(props.word.url)
    return u.hostname + u.pathname
  } catch {
    return props.word.url
  }
})

function openUrl() {
  window.open(props.word.url + '#wordcatch-id=' + props.word.id)
}

async function onRemove() {
  await chrome.runtime.sendMessage({ type: 'removeWord', id: props.word.id })
  emit('removed')
}
</script>

<style scoped>
.wc-word-item {
  padding: 8px 4px;
  border-bottom: 1px solid #f0f0f0;
}

.wc-word-main {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.wc-word-text {
  font-weight: bold;
  font-size: 14px;
  color: #1a73e8;
}

.wc-word-phonetic {
  font-size: 12px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wc-word-sentence {
  margin-top: 4px;
  font-size: 12px;
  color: #888;
  line-height: 1.4;
}

.wc-word-meta {
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.wc-word-url {
  font-size: 11px;
  color: #999;
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 260px;
}

.wc-word-url:hover {
  color: #1a73e8;
  text-decoration: underline;
}

.wc-word-delete {
  margin-left: auto;
  padding: 2px 8px;
  border: none;
  background: none;
  color: #ff4444;
  font-size: 12px;
  cursor: pointer;
}

.wc-word-delete:hover {
  background: #fff0f0;
  border-radius: 4px;
}
</style>
