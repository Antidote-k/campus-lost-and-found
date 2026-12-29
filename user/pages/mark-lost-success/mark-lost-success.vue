<template>
  <view class="page-shell mls-root">
    <app-header title="标记丢失" />
    <view class="confetti-wrap">
      <view class="confetti" v-for="(c, i) in confetti" :key="i" :style="c"></view>
    </view>

    <view class="content">
      <view class="success-icon">
        <view class="check-circle">
          <svg class="checkmark" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
      </view>
      <text class="success-title">标记成功！</text>
      <text class="success-sub">您的物品已进入 AI 智能监控</text>

      <view class="promise-row">
        <view class="promise-card">
          <view class="promise-icon">⏱️</view>
          <text class="promise-num">24 小时</text>
          <text class="promise-label">系统将为您持续 AI 监控</text>
        </view>
        <view class="promise-card">
          <view class="promise-icon">🔔</view>
          <text class="promise-num">立即通知</text>
          <text class="promise-label">找到后第一时间通知您</text>
        </view>
      </view>

      <view class="summary glass-card">
        <view class="summary-row" v-for="(r, i) in rows" :key="i">
          <text class="summary-label">{{ r.label }}</text>
          <text class="summary-value" :class="{ accent: r.accent }">{{ r.value }}</text>
        </view>
      </view>

      <view class="btn-group">
        <button class="btn-gradient btn-primary" @tap="onMonitor">查看 AI 监控</button>
        <button class="ghost-btn" @tap="onBack">返回详情</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getDetail } from '../../api/items'

const colors = ['#0ABAB5', '#22C55E', '#F59E0B', '#3B82F6']
const confetti = colors.flatMap((color, ci) =>
  [0, 1].map((k) => {
    const left = 10 + (ci * 25) + (k * 13)
    const delay = (ci * 0.15 + k * 0.25).toFixed(2)
    const rot = (ci * 80 + k * 200)
    return {
      left: left + '%',
      background: color,
      animationDelay: delay + 's',
      transform: 'rotate(' + rot + 'deg)'
    }
  })
)

const rows = ref([])
const itemId = ref('')

onLoad(async (q) => {
  itemId.value = q.id || ''
  if (!itemId.value) {
    rows.value = [
      { label: '物品名称', value: '未知' },
      { label: '丢失地点', value: '未知' },
      { label: '丢失时间', value: '未知' },
      { label: '监控状态', value: '监控中', accent: true }
    ]
    return
  }
  try {
    const res = await getDetail(itemId.value)
    const item = res.data || {}
    rows.value = [
      { label: '物品名称', value: item.name || '未知' },
      { label: '丢失地点', value: item.lostPlace || item.place || '未知' },
      { label: '丢失时间', value: item.lostTime || '未知' },
      { label: '监控状态', value: '监控中', accent: true }
    ]
  } catch (_) {
    rows.value = [
      { label: '物品名称', value: '未知' },
      { label: '丢失地点', value: '未知' },
      { label: '丢失时间', value: '未知' },
      { label: '监控状态', value: '监控中', accent: true }
    ]
  }
})

const onMonitor = () => uni.navigateTo({ url: '/pages/ai-monitor/ai-monitor?id=' + encodeURIComponent(itemId.value) })
const onBack = () => uni.navigateBack()
</script>

<style scoped>
.mls-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 70px 14px 40px; display: flex; flex-direction: column; align-items: center; }

.confetti-wrap { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; overflow: hidden; z-index: 0; }
.confetti { position: absolute; top: -12px; width: 8px; height: 8px; border-radius: 2px; animation: confettiFall 3s ease-out forwards; }
@keyframes confettiFall {
  0% { top: -12px; opacity: 1; }
  100% { top: 110vh; opacity: 0; transform: translateY(100vh) rotate(720deg); }
}

.success-icon { position: relative; width: 88px; height: 88px; margin-bottom: 22px; animation: scaleIn .5s cubic-bezier(.175,.885,.32,1.275) both; }
@keyframes scaleIn { 0% { transform: scale(0); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.check-circle { width: 88px; height: 88px; border-radius: 50%; background: rgba(34,197,94,.10); display: flex; align-items: center; justify-content: center; }
.checkmark { width: 40px; height: 40px; }
.success-title { font-size: 24px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); margin-bottom: 8px; animation: fadeUp .4s ease .4s both; }
.success-sub { font-size: 14px; color: #6B7685; margin-bottom: 30px; text-align: center; animation: fadeUp .4s ease .5s both; }
@keyframes fadeUp { 0% { opacity: 0; transform: translateY(12px); } 100% { opacity: 1; transform: translateY(0); } }

.promise-row { width: 100%; display: flex; gap: 10px; margin-bottom: 22px; animation: fadeUp .4s ease .6s both; }
.promise-card { flex: 1; background: rgba(34,197,94,.06); border: 1px solid rgba(34,197,94,.15); border-radius: 16px; padding: 16px 12px; text-align: center; }
.promise-icon { font-size: 22px; margin-bottom: 6px; }
.promise-num { display: block; font-size: 16px; font-weight: 700; color: #22C55E; }
.promise-label { display: block; font-size: 11px; color: #6B7685; margin-top: 2px; }

.summary { width: 100%; padding: 16px; border-radius: 16px; margin-bottom: 28px; animation: fadeUp .4s ease .7s both; }
.summary-row { display: flex; justify-content: space-between; padding: 10px 0; }
.summary-row:not(:last-child) { border-bottom: 1px solid var(--campus-neutral-100); }
.summary-label { font-size: 13px; color: #6B7685; }
.summary-value { font-size: 14px; font-weight: 500; color: #2D3748; }
.summary-value.accent { color: var(--campus-primary); }

.btn-group { width: 100%; display: flex; flex-direction: column; gap: 12px; animation: fadeUp .4s ease .8s both; }
.btn-primary { width: 100%; padding: 14px; border-radius: 12px; font-size: 15px; font-weight: 600; min-height: 50px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.ghost-btn { width: 100%; padding: 14px; border-radius: 12px; font-size: 15px; font-weight: 500; background: #F0F3F5; color: #4A5565; min-height: 50px; display: flex; align-items: center; justify-content: center; }
</style>
