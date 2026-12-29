<template>
  <view class="app-picker">
    <view class="app-picker__trigger" :class="{'app-picker__trigger--disabled': disabled}" @tap="toggle">
      <text :class="['app-picker__value', { 'is-placeholder': !hasValue }]">{{ display }}</text>
      <svg class="app-picker__caret" :class="{ 'is-open': open }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
    </view>
    <transition name="app-picker-fade">
    <view v-if="open" class="app-picker__panel">
      <view
        v-for="opt in normalized"
        :key="opt.value"
        class="app-picker__option"
        :class="{ 'is-active': opt.value === modelValue }"
        @tap="select(opt)"
      >
        <text>{{ opt.label }}</text>
        <svg v-if="opt.value === modelValue" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </view>
    </view>
    </transition>
    <view v-if="open" class="app-picker__mask" @tap="open = false"></view>
  </view>
</template>

<script setup>
// 自定义下拉选择器：替代 <select>（小程序/APP 端不兼容原生 select）。
// 支持 options 为字符串数组或 {value,label} 数组；v-model 传出选中值。
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择' },
  disabled: { type: Boolean, default: false }
})
const emit = defineEmits(['change', 'update:modelValue'])

const open = ref(false)
const normalized = computed(() =>
  props.options.map((o) => (typeof o === 'object' && o !== null ? o : { value: o, label: o }))
)
const hasValue = computed(() => props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined)
const display = computed(() => {
  if (!hasValue.value) return props.placeholder
  const found = normalized.value.find((o) => o.value === props.modelValue)
  return found ? found.label : props.modelValue
})

const toggle = () => { if (props.disabled) return; open.value = !open.value }
const select = (opt) => {
  open.value = false
  if (opt.value === props.modelValue) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
}
</script>

<style scoped>
.app-picker { position: relative; width: 100%; }
.app-picker__trigger {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px;
  border: 1px solid var(--campus-border);
  border-radius: 12px;
  background: var(--campus-card, #FFFFFF);
  min-height: 48px;
  box-sizing: border-box;
}
.app-picker__value { font-size: 15px; color: var(--campus-foreground); }
.app-picker__value.is-placeholder { color: var(--campus-neutral-400); }
.app-picker__caret { transition: transform 0.2s ease; flex-shrink: 0; }
.app-picker__caret.is-open { transform: rotate(180deg); }
.app-picker__trigger--disabled { opacity: 0.5; }
.app-picker__panel {
  position: absolute; top: calc(100% + 6px); left: 0; right: 0;
  background: var(--campus-card, #FFFFFF); border: 1px solid var(--campus-border);
  border-radius: 12px; box-shadow: var(--sh-card);
  z-index: 30; overflow: hidden;
  max-height: 260px; overflow-y: auto;
}
.app-picker__option {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px; font-size: 14px; color: var(--campus-card-foreground);
  border-bottom: 1px solid var(--campus-neutral-100);
}
.app-picker__option:last-child { border-bottom: none; }
.app-picker__option.is-active { color: var(--campus-primary); font-weight: 600; }
.app-picker__mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 20; }
.app-picker-fade-enter-active, .app-picker-fade-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.app-picker-fade-enter-from, .app-picker-fade-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
