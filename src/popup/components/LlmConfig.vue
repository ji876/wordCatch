<template>
  <div class="wc-llm-config">
    <div class="wc-llm-label">{{ label }}</div>
    <div class="wc-llm-fields">
      <label class="wc-llm-field">
        <span>Base URL</span>
        <input
          type="text"
          :value="modelValue.baseUrl"
          @input="onInput('baseUrl', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="wc-llm-field">
        <span>API Key</span>
        <input
          type="password"
          :value="modelValue.apiKey"
          @input="onInput('apiKey', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label class="wc-llm-field">
        <span>Model</span>
        <input
          type="text"
          :value="modelValue.model"
          @input="onInput('model', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <label v-if="voice" class="wc-llm-field">
        <span>Voice</span>
        <input
          type="text"
          :value="modelValue.voice ?? ''"
          @input="onInput('voice', ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>
    <div class="wc-llm-test">
      <button
        class="wc-llm-test-btn"
        :disabled="testing"
        @click="testConnection"
      >{{ testing ? '测试中...' : '测试连接' }}</button>
      <span v-if="testResult" :class="testResult.success ? 'wc-llm-test-ok' : 'wc-llm-test-err'">
        {{ testResult.success ? '连接成功' : testResult.error }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { LlmConfig } from '../../shared/types'

const props = defineProps<{
  modelValue: LlmConfig
  label: string
  voice?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: LlmConfig]
}>()

const testing = ref(false)
const testResult = ref<{ success: boolean; error?: string } | null>(null)
let testTimer: ReturnType<typeof setTimeout> | null = null

function onInput(key: keyof LlmConfig, value: string) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

async function testConnection() {
  testing.value = true
  testResult.value = null
  if (testTimer) clearTimeout(testTimer)

  const resp: any = await chrome.runtime.sendMessage({
    type: 'testConnection',
    config: props.modelValue,
  })

  testing.value = false
  testResult.value = {
    success: resp?.success ?? false,
    error: resp?.error,
  }

  testTimer = setTimeout(() => {
    testResult.value = null
  }, 3000)
}
</script>

<style scoped>
.wc-llm-config {
  margin-bottom: 12px;
}

.wc-llm-label {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  color: #333;
}

.wc-llm-fields {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 8px;
}

.wc-llm-field {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.wc-llm-field span {
  width: 64px;
  flex-shrink: 0;
  color: #666;
}

.wc-llm-field input {
  flex: 1;
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  outline: none;
}

.wc-llm-field input:focus {
  border-color: #1a73e8;
}

.wc-llm-test {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  padding-left: 8px;
}

.wc-llm-test-btn {
  padding: 3px 10px;
  font-size: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  color: #333;
  cursor: pointer;
  outline: none;
}

.wc-llm-test-btn:hover:not(:disabled) {
  border-color: #1a73e8;
  color: #1a73e8;
}

.wc-llm-test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.wc-llm-test-ok {
  font-size: 12px;
  color: #34a853;
}

.wc-llm-test-err {
  font-size: 12px;
  color: #ea4335;
}
</style>
