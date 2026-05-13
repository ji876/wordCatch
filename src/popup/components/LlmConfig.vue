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
  </div>
</template>

<script setup lang="ts">
import type { LlmConfig } from '../../shared/types'

const props = defineProps<{
  modelValue: LlmConfig
  label: string
  voice?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: LlmConfig]
}>()

function onInput(key: keyof LlmConfig, value: string) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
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
</style>
