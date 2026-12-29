<template>
  <view class="page-shell mw-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>
    <app-header title="匹配等待" />

    <view class="content">
      <view class="radar">
        <view class="radar__ring"></view>
        <view class="radar__ring"></view>
        <view class="radar__ring"></view>
        <view class="radar__sweep"></view>
        <view class="radar__pulse"></view>
        <view class="radar__pulse delay1"></view>
        <view class="radar__pulse delay2"></view>
        <view class="radar__dot"></view>
      </view>

      <view class="label">
        <text class="label__t">AI 正在匹配...</text>
        <text class="label__s">系统正在搜索失主信息，预计需要 <text class="hl">1-3 分钟</text></text>
      </view>

      <view class="soft-card stats">
        <view class="stats__item">
          <text class="stats__v">{{ onlineCount }}</text>
          <text class="stats__k">公共池物品</text>
        </view>
        <view class="stats__div"></view>
        <view class="stats__item">
          <text class="stats__v">{{ lostCount }}</text>
          <text class="stats__k">寻物中</text>
        </view>
        <view class="stats__div"></view>
        <view class="stats__item">
          <text class="stats__v">{{ matchedCount }}</text>
          <text class="stats__k">已匹配</text>
        </view>
      </view>

      <view class="glass-card progress">
        <view class="progress__head">
          <text class="progress__icon">⚡</text>
          <text class="progress__t">匹配进度</text>
        </view>
        <view class="progress__bar"><view class="progress__fill" :style="{ width: progress + '%' }"></view></view>
        <view class="progress__detail">
          <text>已扫描 <text class="hl">{{ progress }}%</text></text>
          <text v-if="progress < 100">预计剩余 {{ estimatedRemain }}</text>
          <text v-else class="hl">匹配完成，即将跳转...</text>
        </view>
      </view>

      <button class="ghost stop-btn" @tap="stopWaiting">停止等待</button>
      <button class="ghost home-btn" @tap="goHome">返回首页</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { getList as getPoolItems } from '../../api/publicPool'
import { getStats } from '../../api/items'

const onlineCount = ref(0)
const lostCount = ref(0)
const matchedCount = ref(0)

// 进度管理
const progress = ref(0)
const TOTAL_STEPS = 100
const STEP_INTERVAL = 1200 // 每步间隔 ms
let progressTimer = null
let stopped = false

const estimatedRemain = computed(() => {
  const remainSteps = TOTAL_STEPS - progress.value
  const remainSeconds = Math.ceil((remainSteps * STEP_INTERVAL) / 1000)
  const m = Math.floor(remainSeconds / 60)
  const s = remainSeconds % 60
  if (m > 0) return m + ' 分钟'
  return s + ' 秒'
})

function startProgress () {
  progressTimer = setInterval(() => {
    if (stopped) return
    if (progress.value < TOTAL_STEPS) {
      // 模拟真实进度：前期快后期慢
      const increment = progress.value < 50 ? 3 : progress.value < 80 ? 2 : 1
      progress.value = Math.min(TOTAL_STEPS, progress.value + increment)
    }
    if (progress.value >= TOTAL_STEPS) {
      clearInterval(progressTimer)
      progressTimer = null
      setTimeout(() => {
        uni.showToast({ title: '匹配完成', icon: 'success', duration: 1500 })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/home/home' })
        }, 1500)
      }, 500)
    }
  }, STEP_INTERVAL)
}

function stopWaiting () {
  uni.showModal({
    title: '停止等待',
    content: '确定要停止匹配吗？',
    success (res) {
      if (res.confirm) {
        stopped = true
        if (progressTimer) { clearInterval(progressTimer); progressTimer = null }
        uni.switchTab({ url: '/pages/home/home' })
      }
    }
  })
}

onLoad(() => {
  startProgress()
  getPoolItems({ category: '全部', sort: '最新上传' }).then(({ data }) => {
    onlineCount.value = (data || []).length
  }).catch(err => console.warn('[match-waiting] req failed:', err))
  getStats().then(({ data }) => {
    if (data) {
      lostCount.value = data.lost || 0
      matchedCount.value = data.matched || 0
    }
  }).catch(err => console.warn('[match-waiting] req failed:', err))
})

onUnload(() => {
  if (progressTimer) { clearInterval(progressTimer); progressTimer = null }
})

function goHome() {
  stopped = true
  if (progressTimer) { clearInterval(progressTimer); progressTimer = null }
  uni.switchTab({ url: '/pages/home/home' })
}
</script>

<style scoped>
.mw-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 24px 24px 40px; display: flex; flex-direction: column; align-items: center; }

.radar { position: relative; width: 200px; height: 200px; margin-bottom: 32px; display: flex; align-items: center; justify-content: center; }
.radar__ring { position: absolute; border-radius: 50%; border: 1.5px solid rgba(10,186,181,0.20); }
.radar__ring:nth-child(1) { width: 80px; height: 80px; }
.radar__ring:nth-child(2) { width: 140px; height: 140px; }
.radar__ring:nth-child(3) { width: 200px; height: 200px; }
.radar__sweep {
  position: absolute; width: 100px; height: 100px; border-radius: 50%;
  background: conic-gradient(from 0deg, transparent 0deg, rgba(10,186,181,0.25) 60deg, transparent 60deg);
  animation: radar-rotate 2s linear infinite;
}
@keyframes radar-rotate { to { transform: rotate(360deg); } }
.radar__pulse {
  position: absolute; width: 200px; height: 200px; border-radius: 50%;
  border: 2px solid rgba(10,186,181,0.30); animation: radar-pulse 2s ease-out infinite;
}
.radar__pulse.delay1 { animation-delay: 0.6s; }
.radar__pulse.delay2 { animation-delay: 1.2s; }
@keyframes radar-pulse { 0% { transform: scale(0.4); opacity: 1; } 100% { transform: scale(1.2); opacity: 0; } }
.radar__dot {
  position: absolute; width: 16px; height: 16px; background: var(--campus-primary);
  border-radius: 50%; z-index: 2; box-shadow: 0 0 12px rgba(10,186,181,0.5);
}
.radar__dot::after {
  content: ''; position: absolute; inset: -4px; border-radius: 50%;
  border: 2px solid rgba(10,186,181,0.30); animation: dot-ping 1.5s ease-out infinite;
}
@keyframes dot-ping { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(2.2); opacity: 0; } }

.label { text-align: center; margin-bottom: 32px; }
.label__t { display: block; font-size: 24px; font-weight: 700; color: var(--campus-foreground); letter-spacing: -0.02em; margin-bottom: 8px; }
.label__s { display: block; font-size: 14px; color: #6B7685; line-height: 1.55; }
.hl { color: var(--campus-primary); font-weight: 600; }

.stats { width: 100%; display: flex; align-items: stretch; padding: 22px; margin-bottom: 16px; }
.stats__item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.stats__v { font-size: 28px; font-weight: 800; color: var(--campus-foreground); letter-spacing: -0.02em; }
.stats__u { font-size: 15px; font-weight: 500; }
.stats__k { font-size: 12px; color: #9AA3AE; }
.stats__div { width: 1px; background: var(--hairline); }

.progress { width: 100%; padding: 18px 20px; margin-bottom: 32px; }
.progress__head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.progress__icon { font-size: 16px; }
.progress__t { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.progress__bar { width: 100%; height: 8px; background: rgba(10,186,181,0.15); border-radius: 9999px; overflow: hidden; margin-bottom: 10px; }
.progress__fill { height: 100%; background: var(--grad-primary); border-radius: 9999px; transition: width 0.6s ease; }
.progress__detail { display: flex; justify-content: space-between; font-size: 12px; color: #9AA3AE; }

.stop-btn {
  width: 100%; height: 52px; font-size: 16px; border-radius: 16px;
  margin-bottom: 12px;
  background: #FFF3E0; color: #F57C00; border: 1.5px solid #FFB74D;
}
.home-btn { width: 100%; height: 52px; font-size: 16px; border-radius: 16px; }
.ghost { background: #fff; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); }
</style>
