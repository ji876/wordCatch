<template>
  <div class="wc-popup">
    <div class="wc-tabs">
      <button
        class="wc-tab"
        :class="{ 'wc-tab-active': activeTab === 'wordbook' }"
        @click="activeTab = 'wordbook'"
      >错题本</button>
      <button
        class="wc-tab"
        :class="{ 'wc-tab-active': activeTab === 'settings' }"
        @click="activeTab = 'settings'"
      >设置</button>
    </div>
    <div class="wc-tab-content">
      <WordBook v-if="activeTab === 'wordbook'" />
      <Settings v-if="activeTab === 'settings'" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import WordBook from './components/WordBook.vue'
import Settings from './components/Settings.vue'

const activeTab = ref<'wordbook' | 'settings'>('wordbook')
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  color: #333;
  background: #fff;
}

.wc-popup {
  width: 400px;
  min-height: 500px;
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.wc-tabs {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
}

.wc-tab {
  flex: 1;
  padding: 10px 0;
  border: none;
  background: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: color 0.2s, border-bottom 0.2s;
  border-bottom: 2px solid transparent;
}

.wc-tab:hover {
  color: #1a73e8;
}

.wc-tab-active {
  color: #1a73e8;
  border-bottom-color: #1a73e8;
  font-weight: 600;
}

.wc-tab-content {
  flex: 1;
  overflow-y: auto;
}
</style>
