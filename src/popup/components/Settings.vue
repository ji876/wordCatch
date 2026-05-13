<template>
  <div class="wc-settings">
    <div class="wc-settings-section">
      <label class="wc-setting-row">
        <span>触发模式</span>
        <select v-model="settings.triggerMode" @change="save">
          <option value="auto">自动</option>
          <option value="icon">图标</option>
          <option value="shortcut">快捷键</option>
        </select>
      </label>
      <label v-if="settings.triggerMode === 'shortcut'" class="wc-setting-row">
        <span>快捷键</span>
        <input
          v-model="settings.shortcut"
          type="text"
          class="wc-input-sm"
          @change="save"
        />
      </label>
    </div>

    <div class="wc-settings-section">
      <label class="wc-setting-row">
        <span>主题</span>
        <select v-model="settings.theme" @change="save">
          <option value="dark">深色</option>
          <option value="light">浅色</option>
          <option value="sidebar">侧栏</option>
        </select>
      </label>
    </div>

    <div class="wc-settings-section">
      <label class="wc-setting-row">
        <span>源语言</span>
        <select v-model="settings.sourceLang" @change="save">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.name }}</option>
        </select>
      </label>
      <label class="wc-setting-row">
        <span>目标语言</span>
        <select v-model="settings.targetLang" @change="save">
          <option v-for="l in LANGUAGES" :key="l.code" :value="l.code">{{ l.name }}</option>
        </select>
      </label>
    </div>

    <div class="wc-settings-section">
      <LlmConfig
        :model-value="settings.llm"
        label="LLM 配置"
        @update:model-value="onLlmUpdate"
      />
    </div>

    <div class="wc-settings-section">
      <label class="wc-setting-row">
        <span>TTS 模式</span>
        <select v-model="settings.tts.mode" @change="save">
          <option value="browser">浏览器</option>
          <option value="llm">LLM</option>
        </select>
      </label>
      <LlmConfig
        v-if="settings.tts.mode === 'llm'"
        :model-value="settings.tts.llm"
        label="TTS LLM 配置"
        :voice="true"
        @update:model-value="onTtsLlmUpdate"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { UserSettings } from '../../shared/types'
import { LANGUAGES, DEFAULT_SETTINGS } from '../../shared/constants'
import LlmConfig from './LlmConfig.vue'

const settings = ref<UserSettings>({ ...DEFAULT_SETTINGS })

async function loadSettings() {
  const resp: any = await chrome.runtime.sendMessage({ type: 'getSettings' })
  if (resp?.settings) {
    settings.value = resp.settings
  }
}

async function save() {
  await chrome.runtime.sendMessage({ type: 'saveSettings', settings: settings.value })
}

function onLlmUpdate(val: UserSettings['llm']) {
  settings.value.llm = val
  save()
}

function onTtsLlmUpdate(val: UserSettings['tts']['llm']) {
  settings.value.tts.llm = val
  save()
}

onMounted(loadSettings)
</script>

<style scoped>
.wc-settings {
  padding: 12px;
}

.wc-settings-section {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.wc-settings-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.wc-setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
}

.wc-setting-row span {
  color: #333;
  flex-shrink: 0;
}

.wc-setting-row select,
.wc-input-sm {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  outline: none;
  min-width: 120px;
}

.wc-setting-row select:focus,
.wc-input-sm:focus {
  border-color: #1a73e8;
}
</style>
