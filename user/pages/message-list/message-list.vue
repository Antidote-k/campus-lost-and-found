<template>
  <view class="page-shell ml-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="消息">
      <template #right>
        <view class="head-action" @tap="goSettings">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </view>
      </template>
    </app-header>

    <view class="content">
      <view class="date-group" v-for="(g, gi) in groups" :key="gi">
        <text class="date-label">{{ g.label }}</text>
        <view
          class="msg-card"
          :class="{ 'msg-card--unread': m.unread }"
          v-for="(m, mi) in g.items"
          :key="mi"
          @tap="open(m)"
        >
          <view class="msg-icon" :style="{ background: iconBg(m.type) }">
            <svg viewBox="0 0 24 24" fill="none" :stroke="iconColor(m.type)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="m.icon" /></svg>
          </view>
          <view class="msg-body">
            <view class="msg-title-row">
              <text class="msg-title">{{ m.title }}</text>
              <text v-if="m.badge" class="msg-badge">{{ m.badge }}</text>
            </view>
            <text class="msg-desc">{{ m.desc }}</text>
            <view class="msg-meta">
              <text class="msg-time">{{ m.time }}</text>
              <view v-if="m.unread" class="unread-dot"></view>
            </view>
          </view>
        </view>
      </view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getGroups } from '../../api/message'

const TYPE_STYLE = {
  system:   { bg: 'rgba(59,130,246,.1)',  color: '#3B82F6', path: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
  activity: { bg: 'rgba(10,186,181,.1)',  color: '#0ABAB5', path: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>' },
  claim:    { bg: 'rgba(34,197,94,.1)',   color: '#22C55E', path: '<path d="M20 6L9 17l-5-5"/>' },
  match:    { bg: 'rgba(245,158,11,.1)',  color: '#F59E0B', path: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>' }
}

const groups = ref([])

onLoad(async () => {
  if (!requireLogin()) return
  const { data } = await getGroups()
  const all = []
  ;(data || []).forEach(g => g.items.forEach(m => all.push(m)))
  all.sort((a, b) => b.id.localeCompare(a.id))
  groups.value = [{
    label: '全部消息',
    items: all.map(m => ({ ...m, icon: (TYPE_STYLE[m.type] || TYPE_STYLE.system).path }))
  }]
})

function iconColor (t) { return (TYPE_STYLE[t] || TYPE_STYLE.system).color }
function iconBg (t) { return (TYPE_STYLE[t] || TYPE_STYLE.system).bg }
function open (m) {
  uni.navigateTo({ url: '/pages/message-detail/message-detail?id=' + m.id })
}
function goSettings () {
  uni.navigateTo({ url: '/pages/message-settings/message-settings' })
}
</script>

<style scoped>
.ml-root { background: var(--campus-bg, #F2F5F7); }
.head-action { padding: 8px; color: #6B7685; }

.date-group { padding: 16px 16px 0; }
.date-label { display: block; font-size: 13px; font-weight: 600; color: var(--campus-text-3, #6B7685); padding: 8px 4px 12px; }
.msg-card { background: #FFF; border: 1px solid var(--hairline, #E4E8EC); border-radius: 12px; padding: 16px; display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; position: relative; }
.msg-card--unread { border-left: 3px solid #F59E0B; }
.msg-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.msg-icon svg { width: 20px; height: 20px; }
.msg-icon--match { background: rgba(245, 158, 11, .1); }
.msg-icon--ai { background: rgba(10, 186, 181, .1); }
.msg-icon--alert { background: rgba(239, 68, 68, .1); }
.msg-body { flex: 1; min-width: 0; }
.msg-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.msg-title { font-size: 14px; font-weight: 600; color: var(--campus-text-1, #1A202C); flex: 1; }
.msg-badge { font-size: 11px; font-weight: 600; background: rgba(245, 158, 11, .1); color: #F59E0B; padding: 2px 8px; border-radius: 8px; white-space: nowrap; margin-left: 8px; }
.msg-desc { font-size: 13px; color: var(--campus-text-3, #6B7685); line-height: 1.45; margin-bottom: 8px; }
.msg-meta { display: flex; align-items: center; justify-content: space-between; }
.msg-time { font-size: 11px; color: #9AA3AE; }
.unread-dot { width: 8px; height: 8px; border-radius: 50%; background: #EF4444; flex-shrink: 0; }
.bottom-space { height: 16px; }
</style>
