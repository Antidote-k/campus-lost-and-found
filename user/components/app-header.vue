<template>
  <view class="app-header safe-top" :class="{ 'app-header--padded-left': showBack }" :style="headerStyle">
    <!-- 返回按钮：左上角，自动检测页面栈深度 -->
    <view
      v-if="showBack"
      class="app-header__back"
      @tap="goBack"
      hover-class="app-header__back--hover"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M16 4L7 12l9 8"
          stroke="var(--campus-foreground, #1A202C)"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </view>

    <!-- 居中标题 -->
    <text class="app-header__title" :class="{ 'app-header__title--has-back': showBack }">
      {{ title }}
    </text>

    <!-- 右侧操作区 -->
    <view class="app-header__right">
      <slot name="right" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

// 状态栏高度：部分机型 env(safe-area-inset-top) 为 0，用系统 statusBarHeight 兜底
let statusBarHeight = 0
try {
  statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
} catch (_) { console.warn('[app-header] op failed:', _) }

const headerStyle = computed(() => ({
  paddingTop: `calc(max(env(safe-area-inset-top), ${statusBarHeight}px) + 8px)`
}))

const props = defineProps({
  title: { type: String, default: '' },
  // showBack: true = 始终显示, false = 始终隐藏, 'auto' = 页面栈 > 1 时自动显示（默认）
  showBack: { type: [Boolean, String], default: 'auto' }
})

const showBack = computed(() => {
  if (props.showBack === false) return false
  if (props.showBack === true) return true
  // auto 模式：仅当页面栈深度 > 1 时显示
  try {
    return getCurrentPages().length > 1
  } catch (_) {
    return false
  }
})

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/home/home' })
  }
}
</script>

<style scoped>
.app-header {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 56px 14px;
  min-height: 56px;
}

/* 有返回按钮时，左边 padding 让位 */
.app-header--padded-left {
  padding-left: 56px;
}

/* 返回按钮 */
.app-header__back {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: transparent;
  transition: background 0.15s ease, transform 0.12s ease;
}
.app-header__back--hover {
  background: var(--campus-primary-soft, rgba(10, 186, 181, 0.08));
  transform: translateY(-50%) scale(0.94);
}

/* 标题 */
.app-header__title {
  font-family: var(--campus-font-title);
  font-size: 18px;
  font-weight: 700;
  color: #1A202C;
  letter-spacing: -0.02em;
  text-align: center;
  line-height: 1.3;
  max-width: calc(100% - 128px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 右侧 */
.app-header__right {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
