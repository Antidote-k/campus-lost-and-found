<template>
  <view
    v-if="canBack"
    class="smart-back"
    :style="{ top: 'calc(max(env(safe-area-inset-top), ' + statusBarHeight + 'px) + 12px)' }"
    @tap="goBack"
    hover-class="smart-back--hover"
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M15 5l-7 7 7 7"
        stroke="var(--campus-primary)"
        stroke-width="2.4"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </view>
</template>

<script setup>
import { canBack } from '../store/nav.js'

const sysInfo = uni.getSystemInfoSync()
const statusBarHeight = sysInfo.statusBarHeight || 0

const goBack = () => {
  if (getCurrentPages().length > 1) {
    uni.navigateBack()
  } else {
    // 默认首页路径
    uni.switchTab({ url: '/pages/home/home' })
  }
}
</script>

<style scoped>
.smart-back {
  position: fixed;
  left: 16px;
  z-index: 150;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  /* fallback: backdrop-filter 不支持时使用不透明背景 */
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(10, 186, 181, 0.18);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

@supports (backdrop-filter: blur(12px)) or (-webkit-backdrop-filter: blur(12px)) {
  .smart-back {
    background: var(--glass-strong);
  }
}
.smart-back--hover {
  transform: scale(0.92);
  box-shadow: 0 2px 8px rgba(10, 186, 181, 0.22);
}
</style>
