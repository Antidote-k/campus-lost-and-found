<template>
  <view class="page-shell ur-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="拾取记录">
      <template #right>
        <view class="top-action" @tap="onChart">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
        </view>
      </template>
    </app-header>

    <view class="content">
      <view class="stats-row">
        <view class="stat-card" v-for="(s, i) in stats" :key="i">
          <text class="stat-value" :class="s.cls">{{ s.num }}</text>
          <text class="stat-label">{{ s.label }}</text>
        </view>
      </view>

      <view class="tabs">
        <view
          v-for="(t, i) in tabs"
          :key="i"
          class="tab"
          :class="{ 'tab--active': i === activeTab }"
          @tap="activeTab = i"
        >{{ t.label }}<text class="tab-count">{{ t.count }}</text></view>
      </view>

      <view class="record-list">
        <view class="record-card glass-card" v-for="(r, i) in records" :key="i" @tap="onItem(r)">
          <view class="record-thumb">{{ r.emoji }}</view>
          <view class="record-info">
            <view class="record-top">
              <text class="record-name">{{ r.name }}</text>
              <text class="record-badge" :class="r.badgeCls">{{ r.badge }}</text>
            </view>
            <view class="record-detail">
              <svg viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {{ r.place }} · {{ r.time }}
            </view>
            <view class="record-points" v-if="r.points">⭐ {{ r.points }}</view>
          </view>
          <view class="record-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import AppHeader from '../../components/app-header.vue'
import { getHistory } from '../../api/upload'

// 上传状态 → 列表徽标样式映射
const statusMap = {
  transferred: { badge: '已移交', badgeCls: 'badge-transferred', points: '+10 积分' },
  matched: { badge: '已匹配', badgeCls: 'badge-matched', points: '+10 积分' },
  matching: { badge: '匹配中', badgeCls: 'badge-waiting', points: null },
  expired: { badge: '已过期', badgeCls: 'badge-expired', points: null }
}

const activeTab = ref(0)
const tabs = [
  { label: '全部', count: 0 },
  { label: '匹配中', count: 0 },
  { label: '已完成', count: 0 }
]
const stats = ref([
  { num: '0', label: '累计上传', cls: 'primary' },
  { num: '0', label: '成功移交', cls: 'success' },
  { num: '0', label: '积分', cls: 'warning' }
])
const records = ref([])

function mapRecord(it) {
  const s = statusMap[it.uploadStatus] || statusMap.matching
  return {
    id: it.id,
    name: it.name,
    emoji: it.emoji || '📦',
    badge: s.badge,
    badgeCls: s.badgeCls,
    points: s.points,
    place: it.place,
    time: it.time
  }
}

onLoad(async () => {
  if (!requireLogin()) return
  const res = await getHistory()
  const list = (res && res.data) || []
  records.value = list.map(mapRecord)
  const matched = list.filter((i) => i.uploadStatus === 'matched' || i.uploadStatus === 'transferred').length
  const matching = list.filter((i) => i.uploadStatus === 'matching').length
  tabs[0].count = list.length
  tabs[1].count = matching
  tabs[2].count = matched
  stats.value = [
    { num: String(list.length), label: '累计上传', cls: 'primary' },
    { num: String(matched), label: '成功移交', cls: 'success' },
    { num: String(list.length * 10), label: '积分', cls: 'warning' }
  ]
})

const onChart = () => uni.showToast({ title: '统计功能开发中', icon: 'none' })
const onItem = (r) => {
  if (!r || !r.id) return
  uni.navigateTo({ url: '/pages/public-pool-detail/public-pool-detail?id=' + r.id })
}
</script>

<style scoped>
.ur-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.top-action { width: 38px; height: 38px; border-radius: 50%; background: var(--glass-strong); border: 1px solid var(--glass-border); display: flex; align-items: center; justify-content: center; color: #4A5565; }
.top-action svg { width: 20px; height: 20px; }

.stats-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 22px; }
.stat-card { background: #FFF; border: 1px solid var(--campus-border); border-radius: 14px; padding: 16px 12px; text-align: center; box-shadow: var(--sh-soft); }
.stat-value { font-family: var(--campus-font-title); font-size: 24px; font-weight: 700; color: #1A202C; letter-spacing: -0.02em; display: block; }
.stat-value.primary { color: var(--campus-primary); }
.stat-value.success { color: #22C55E; }
.stat-value.warning { color: #F59E0B; }
.stat-label { font-size: 12px; color: #9AA3AE; margin-top: 4px; display: block; }

.tabs { display: flex; gap: 4px; background: #F0F3F5; border-radius: 12px; padding: 4px; margin-bottom: 18px; }
.tab { flex: 1; height: 40px; border-radius: 10px; font-size: 14px; font-weight: 500; color: #6B7685; display: flex; align-items: center; justify-content: center; gap: 4px; }
.tab--active { background: #FFF; color: #1A202C; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
.tab-count { font-size: 11px; font-weight: 600; padding: 1px 6px; border-radius: 9999px; background: rgba(10,186,181,.10); color: var(--campus-primary); }
.tab--active .tab-count { background: rgba(10,186,181,.15); }

.record-list { display: flex; flex-direction: column; gap: 12px; }
.record-card { display: flex; gap: 14px; align-items: flex-start; padding: 16px; border-radius: 16px; }
.record-thumb { width: 64px; height: 64px; border-radius: 12px; background: #F0F3F5; display: flex; align-items: center; justify-content: center; font-size: 30px; flex-shrink: 0; }
.record-info { flex: 1; min-width: 0; }
.record-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.record-name { font-size: 15px; font-weight: 600; color: #2D3748; }
.record-badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; white-space: nowrap; flex-shrink: 0; margin-left: 8px; }
.badge-matched { background: rgba(34,197,94,.10); color: #22C55E; }
.badge-waiting { background: rgba(245,158,11,.10); color: #F59E0B; }
.badge-transferred { background: rgba(10,186,181,.10); color: var(--campus-primary); }
.badge-expired { background: rgba(203,213,219,.20); color: #9AA3AE; }
.record-detail { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.record-detail svg { width: 12px; height: 12px; flex-shrink: 0; }
.record-points { display: flex; align-items: center; gap: 4px; margin-top: 6px; font-size: 12px; font-weight: 600; color: #F59E0B; }
.record-arrow { display: flex; align-items: center; justify-content: center; flex-shrink: 0; align-self: center; }
.record-arrow svg { width: 18px; height: 18px; }
</style>
