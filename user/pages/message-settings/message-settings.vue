<template>
  <view class="page-shell ms-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="通知设置" />

    <view class="content">
      <view class="section">
        <view class="section__header">通知类型</view>
        <view class="list-card">
          <view class="list-item" v-for="(t, i) in types" :key="i">
            <view class="list-item__left">
              <view class="list-item__icon" :style="{ background: t.bg }">
                <svg viewBox="0 0 24 24" fill="none" :stroke="t.color" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="t.icon" /></svg>
              </view>
              <view class="list-item__body">
                <text class="list-item__label">{{ t.label }}</text>
                <text class="list-item__sub">{{ t.desc }}</text>
              </view>
            </view>
            <view class="toggle" :class="{ 'toggle--on': t.on }" @tap="t.on = !t.on"><view class="toggle__knob"></view></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">免打扰设置</view>
        <view class="dnd-card">
          <view class="dnd-head">
            <view class="dnd-left">
              <view class="dnd-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              </view>
              <view class="dnd-text">
                <text class="list-item__label">免打扰时段</text>
                <text class="list-item__sub">在以下时段内不发送通知</text>
              </view>
            </view>
            <view class="toggle" :class="{ 'toggle--on': dnd }" @tap="dnd = !dnd"><view class="toggle__knob"></view></view>
          </view>
          <view class="dnd-time">
            <view>
              <text class="dnd-time__label">开始时间</text>
              <view class="dnd-range"><text>23:00</text><text class="sep">-</text><text>07:00</text></view>
            </view>
            <view style="text-align:right">
              <text class="dnd-time__label">时长</text>
              <text class="dnd-time__value">8 小时</text>
            </view>
          </view>
        </view>
      </view>

      <view class="reset-section">
        <view class="reset-link" @tap="reset">恢复默认设置</view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const dnd = ref(true)
const types = ref([
  { label: '匹配通知', desc: '当 AI 发现与您物品匹配的结果时推送', on: true, color: '#F59E0B', bg: 'rgba(245,158,11,.1)', icon: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z' },
  { label: '系统通知', desc: '会员到期、版本更新等系统消息', on: true, color: '#3B82F6', bg: 'rgba(59,130,246,.1)', icon: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 8v4M12 16h.01' },
  { label: '活动通知', desc: '校园活动、限时优惠等推广信息', on: false, color: '#0ABAB5', bg: 'rgba(10,186,181,.1)', icon: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7' },
  { label: '监控提醒', desc: 'AI 监控扫描到疑似物品时实时提醒', on: true, color: '#22C55E', bg: 'rgba(34,197,94,.1)', icon: 'M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9' },
  { label: '认领动态', desc: '物品被他人认领、状态变更时推送', on: true, color: '#EF4444', bg: 'rgba(239,68,68,.1)', icon: 'M22 12h-4l-3 9L9 3l-3 9H2' }
])

function reset () {
  types.value.forEach((t) => {
    t.on = t.label !== '活动通知'
  })
  dnd.value = true
  uni.showToast({ title: '已恢复默认', icon: 'none' })
}
</script>

<style scoped>
.ms-root { background: var(--campus-bg, #F2F5F7); }

.section { margin: 12px 16px; }
.section__header { padding: 14px 16px 6px; font-size: 13px; color: var(--campus-text-3, #6B7685); font-weight: 500; }

.list-card { background: #FFF; border-radius: 12px; overflow: hidden; }
.list-item { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.list-item:last-child { border-bottom: none; }
.list-item__left { display: flex; align-items: center; gap: 12px; flex: 1; }
.list-item__icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.list-item__icon svg { width: 18px; height: 18px; }
.list-item__body { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.list-item__label { font-size: 14px; font-weight: 600; color: var(--campus-text-1, #1A202C); }
.list-item__sub { font-size: 12px; color: var(--campus-text-3, #6B7685); }

.toggle { width: 48px; height: 28px; border-radius: 14px; background: #E4E8EC; position: relative; flex-shrink: 0; transition: background .2s; }
.toggle--on { background: var(--campus-primary); }
.toggle__knob { position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: #FFF; box-shadow: 0 1px 3px rgba(0, 0, 0, .15); transition: transform .2s; }
.toggle--on .toggle__knob { transform: translateX(20px); }

.dnd-card { background: #FFF; border-radius: 12px; padding: 20px; }
.dnd-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.dnd-left { display: flex; align-items: center; gap: 10px; }
.dnd-icon { width: 36px; height: 36px; border-radius: 8px; background: rgba(156, 163, 174, .1); display: flex; align-items: center; justify-content: center; }
.dnd-icon svg { width: 18px; height: 18px; }
.dnd-text { display: flex; flex-direction: column; gap: 2px; }
.dnd-time { display: flex; align-items: center; justify-content: space-between; background: #F7F9FA; border-radius: 10px; padding: 14px 16px; }
.dnd-time__label { font-size: 13px; color: var(--campus-text-3, #6B7685); }
.dnd-time__value { display: block; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); margin-top: 4px; }
.dnd-range { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
.dnd-range text { font-size: 15px; font-weight: 600; color: var(--campus-text-1, #1A202C); background: #F0F3F5; padding: 6px 12px; border-radius: 8px; }
.dnd-range .sep { color: #9AA3AE; background: none; padding: 0; }

.reset-section { padding: 24px 0 8px; text-align: center; }
.reset-link { font-size: 13px; color: var(--campus-primary); }
.bottom-space { height: 12px; }
</style>
