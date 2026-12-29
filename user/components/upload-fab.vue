<template>
  <view class="upload-fab" @tap="go" hover-class="upload-fab--hover">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  </view>
</template>

<script setup>
const props = defineProps({
  to: { type: String, default: '/pages/upload-entry/upload-entry' }
})
const go = () => uni.navigateTo({ url: props.to })
</script>

<style scoped>
.upload-fab {
  position: fixed;
  right: 18px;
  bottom: calc(env(safe-area-inset-bottom) + 64px);
  z-index: 150;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--grad-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(10, 186, 181, 0.38);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.upload-fab--hover {
  transform: scale(0.92);
  box-shadow: 0 3px 12px rgba(10, 186, 181, 0.45);
}
</style>
