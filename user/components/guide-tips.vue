<template>
  <view v-if="visible" class="guide-overlay" :style="{ zIndex: zIndex }">
    <!-- 四块遮罩 -->
    <view v-if="hasTarget" class="mask mask-top" :style="maskTopStyle" @tap="onMaskTap"></view>
    <view v-if="hasTarget" class="mask mask-bottom" :style="maskBottomStyle" @tap="onMaskTap"></view>
    <view v-if="hasTarget" class="mask mask-left" :style="maskLeftStyle" @tap="onMaskTap"></view>
    <view v-if="hasTarget" class="mask mask-right" :style="maskRightStyle" @tap="onMaskTap"></view>

    <!-- 无target时全屏半透明遮罩 -->
    <view v-if="!hasTarget" class="mask-full" @tap="onMaskTap"></view>

    <!-- 高亮框 -->
    <view v-if="hasTarget" class="highlight-box" :style="highlightStyle"></view>

    <!-- 气泡 -->
    <view class="bubble-wrap" :style="bubbleWrapStyle">
      <view class="bubble" :class="'bubble--' + actualPlacement">
        <view v-if="currentStep.title" class="bubble-title">{{ currentStep.title }}</view>
        <view class="bubble-desc">{{ currentStep.content }}</view>
        <!-- 进度点 -->
        <view v-if="steps.length > 1" class="bubble-dots">
          <view v-for="(s, i) in steps" :key="i" class="dot" :class="{ 'dot--active': i === currentIndex }"></view>
        </view>
        <!-- 按钮区 -->
        <view class="bubble-actions">
          <view v-if="showSkip && currentIndex < steps.length - 1" class="bubble-skip" @tap="onSkip">跳过</view>
          <view v-if="currentIndex > 0" class="bubble-prev" @tap="onPrev">上一步</view>
          <view class="bubble-next" @tap="onNext">{{ currentIndex === steps.length - 1 ? doneText : nextText }}</view>
        </view>
        <!-- 箭头 -->
        <view v-if="hasTarget" class="bubble-arrow" :class="'arrow--' + actualPlacement"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { onReady } from '@dcloudio/uni-app'

const props = defineProps({
  steps: { type: Array, default: () => [] },
  storageKey: { type: String, default: '' },
  show: { type: Boolean, default: true },
  maskColor: { type: String, default: 'rgba(0,0,0,0.55)' },
  zIndex: { type: Number, default: 9900 },
  showSkip: { type: Boolean, default: true },
  nextText: { type: String, default: '下一步' },
  doneText: { type: String, default: '知道了' }
})

const emit = defineEmits(['skip', 'complete', 'step-change'])

const visible = ref(false)
const currentIndex = ref(0)
const rect = ref(null) // { top, left, width, height }
function getWinSize() {
  const info = uni.getSystemInfoSync()
  return { w: info.windowWidth, h: info.windowHeight }
}

const currentStep = computed(() => props.steps[currentIndex.value] || {})
const hasTarget = computed(() => !!currentStep.value.target && !!rect.value)
const padding = computed(() => currentStep.value.highlightPadding ?? 8)

// 实际气泡方向
const actualPlacement = computed(() => {
  if (!hasTarget.value) return 'center'
  const p = currentStep.value.placement || 'auto'
  if (p !== 'auto') {
    // 暂不支持 left/right 方向，映射到 top/bottom
    if (p === 'left' || p === 'right') return 'bottom'
    return p
  }
  // auto: 目标上方空间够就top，否则bottom
  const r = rect.value
  if (!r) return 'bottom'
  const spaceAbove = r.top
  const spaceBelow = getWinSize().h - r.top - r.height
  return spaceAbove > spaceBelow ? 'top' : 'bottom'
})

// 遮罩样式（四块拼接）
const maskTopStyle = computed(() => {
  if (!rect.value) return {}
  const r = rect.value
  const p = padding.value
  return {
    top: '0', left: '0', right: '0',
    height: Math.max(0, r.top - p) + 'px',
    background: props.maskColor
  }
})
const maskBottomStyle = computed(() => {
  if (!rect.value) return {}
  const r = rect.value
  const p = padding.value
  return {
    bottom: '0', left: '0', right: '0',
    top: (r.top + r.height + p) + 'px',
    background: props.maskColor
  }
})
const maskLeftStyle = computed(() => {
  if (!rect.value) return {}
  const r = rect.value
  const p = padding.value
  return {
    top: Math.max(0, r.top - p) + 'px',
    left: '0',
    width: Math.max(0, r.left - p) + 'px',
    height: (r.height + p * 2) + 'px',
    background: props.maskColor
  }
})
const maskRightStyle = computed(() => {
  if (!rect.value) return {}
  const r = rect.value
  const p = padding.value
  return {
    top: Math.max(0, r.top - p) + 'px',
    right: '0',
    left: (r.left + r.width + p) + 'px',
    height: (r.height + p * 2) + 'px',
    background: props.maskColor
  }
})

// 高亮框样式
const highlightStyle = computed(() => {
  if (!rect.value) return {}
  const r = rect.value
  const p = padding.value
  return {
    top: (r.top - p) + 'px',
    left: (r.left - p) + 'px',
    width: (r.width + p * 2) + 'px',
    height: (r.height + p * 2) + 'px',
    borderRadius: '12px',
    boxShadow: '0 0 0 2px rgba(10, 186, 181, 0.3)'
  }
})

// 气泡定位
const bubbleWrapStyle = computed(() => {
  if (!hasTarget.value) {
    // 居中卡片
    return {
      position: 'fixed',
      top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '80%'
    }
  }
  const r = rect.value
  const p = padding.value
  const ap = actualPlacement.value
  const s = { position: 'fixed', left: '0', right: '0' }
  if (ap === 'top') {
    s.bottom = (getWinSize().h - r.top + p + 12) + 'px'
  } else if (ap === 'bottom') {
    s.top = (r.top + r.height + p + 12) + 'px'
  } else {
    s.top = (r.top + r.height + p + 12) + 'px'
  }
  return s
})

// 查询目标元素位置
function queryTarget() {
  const step = props.steps[currentIndex.value]
  if (!step || !step.target) {
    rect.value = null
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    const sel = '[data-guide="' + step.target + '"]'
    uni.createSelectorQuery()
      .select(sel)
      .boundingClientRect()
      .exec((res) => {
        if (res && res[0]) {
          rect.value = res[0]
        } else {
          // 目标未渲染，跳过此步
          rect.value = null
          if (currentIndex.value < props.steps.length - 1) {
            currentIndex.value++
            nextTick(() => queryTarget().then(resolve))
            return
          }
        }
        resolve()
      })
  })
}

let inited = false
async function initGuide() {
  if (inited || !props.show || !props.steps.length) return
  inited = true
  if (props.storageKey) {
    try {
      const done = uni.getStorageSync(props.storageKey)
      if (done === true || done === 'true') return
    } catch (_) { console.warn('[guide-tips] op failed:', _) }
  }
  visible.value = true
  currentIndex.value = 0
  await nextTick()
  await queryTarget()
}

function onNext() {
  if (currentIndex.value >= props.steps.length - 1) {
    finishGuide()
    return
  }
  currentIndex.value++
  emit('step-change', currentIndex.value)
  nextTick(() => queryTarget())
}

function onPrev() {
  if (currentIndex.value <= 0) return
  currentIndex.value--
  emit('step-change', currentIndex.value)
  nextTick(() => queryTarget())
}

function onSkip() {
  finishGuide()
  emit('skip')
}

function onMaskTap() {
  // 点击遮罩不自动跳步，避免误触
}

function finishGuide() {
  visible.value = false
  if (props.storageKey) {
    try { uni.setStorageSync(props.storageKey, true) } catch (_) { console.warn('[guide-tips] op failed:', _) }
  }
  emit('complete')
}

// 外部控制显隐
watch(() => props.show, (v) => {
  if (v) initGuide()
  else { visible.value = false; inited = false }
})

onReady(() => {
  setTimeout(() => initGuide(), 300)
})
</script>

<style scoped>
.guide-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  pointer-events: auto;
}

.mask {
  position: absolute;
  transition: all 0.2s ease;
}

.mask-full {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: var(--guide-mask-color, rgba(0,0,0,0.55));
}

.highlight-box {
  position: absolute;
  z-index: 1;
  border-radius: 12px;
  transition: all 0.25s ease;
}

.bubble-wrap {
  z-index: 2;
  display: flex;
  justify-content: center;
  padding: 0 16px;
}

.bubble {
  position: relative;
  background: #FFFFFF;
  border-radius: 16px;
  padding: 18px 20px 14px;
  max-width: 300px;
  min-width: 220px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08);
  animation: bubbleIn 0.25s ease;
}

@keyframes bubbleIn {
  from { opacity: 0; transform: translateY(8px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.bubble-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--campus-foreground, #1A202C);
  margin-bottom: 6px;
  line-height: 1.4;
}

.bubble-desc {
  font-size: 14px;
  color: var(--campus-foreground-secondary, #4A5565);
  line-height: 1.55;
}

.bubble-dots {
  display: flex;
  gap: 5px;
  margin-top: 12px;
  justify-content: center;
}

.dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--campus-border, #E4E8EC);
  transition: all 0.2s;
}

.dot--active {
  width: 18px;
  border-radius: 3px;
  background: var(--campus-primary, #0ABAB5);
}

.bubble-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 14px;
}

.bubble-skip {
  font-size: 13px;
  color: var(--campus-foreground-tertiary, #9AA3AE);
  padding: 4px 8px;
}

.bubble-prev {
  font-size: 13px;
  color: #6B7685;
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--campus-neutral-50, #F0F3F5);
  font-weight: 500;
}

.bubble-next {
  font-size: 13px;
  color: #FFF;
  padding: 7px 18px;
  border-radius: 8px;
  background: linear-gradient(135deg, #0ABAB5 0%, #16C7C1 100%);
  font-weight: 600;
}

/* 箭头 */
.bubble-arrow {
  position: absolute;
  width: 12px; height: 12px;
  background: #FFFFFF;
  transform: rotate(45deg);
  left: 50%;
  margin-left: -6px;
}

.arrow--top {
  bottom: -6px;
  box-shadow: 3px 3px 6px rgba(0,0,0,0.06);
}

.arrow--bottom {
  top: -6px;
  box-shadow: -3px -3px 6px rgba(0,0,0,0.06);
}

.arrow--center {
  display: none;
}
</style>
