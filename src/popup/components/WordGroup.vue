<template>
  <div class="wc-group">
    <div class="wc-group-header" @click="expanded = !expanded">
      <span class="wc-group-title">{{ groupTitle }}</span>
      <span class="wc-group-badge">{{ words.length }}</span>
      <span class="wc-group-arrow">{{ expanded ? '▼' : '▶' }}</span>
    </div>
    <div v-if="expanded" class="wc-group-body">
      <WordItem
        v-for="w in words"
        :key="w.id"
        :word="w"
        @removed="$emit('removed')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { WordRecord } from '../../shared/types'
import WordItem from './WordItem.vue'

const props = defineProps<{
  groupTitle: string
  words: WordRecord[]
  defaultExpanded: boolean
}>()

defineEmits<{
  removed: []
}>()

const expanded = ref(props.defaultExpanded)
</script>

<style scoped>
.wc-group {
  margin-bottom: 8px;
}

.wc-group-header {
  display: flex;
  align-items: center;
  padding: 8px 4px;
  cursor: pointer;
  user-select: none;
  border-radius: 4px;
}

.wc-group-header:hover {
  background: #f5f7fa;
}

.wc-group-title {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.wc-group-badge {
  margin-left: 8px;
  padding: 1px 6px;
  background: #e8f0fe;
  color: #1a73e8;
  border-radius: 10px;
  font-size: 11px;
}

.wc-group-arrow {
  margin-left: auto;
  font-size: 10px;
  color: #999;
}

.wc-group-body {
  padding-left: 8px;
}
</style>
