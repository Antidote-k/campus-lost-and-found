<template>
  <view class="page-root">

    <!-- 顶部问候 + 标题 -->
    <view class="top-bar safe-top">
      <view class="title-wrap">
        <text class="title">物品管理</text>
        <text class="title-sub">{{ stats.total || 0 }} 件登记中</text>
      </view>
      <view class="top-right">
        <view class="icon-btn" @tap="onFilter">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        </view>
      </view>
    </view>

    <!-- 分类标签 -->
    <scroll-view class="tabs" scroll-x="true">
      <view
        v-for="(t, i) in tabs"
        :key="i"
        class="tab"
        :class="{ 'tab--active': i === activeTab }"
        @tap="activeTab = i"
      >{{ t }}</view>
    </scroll-view>

    <!-- 物品列表 -->
    <view class="content">
      <view v-if="items.length === 0" class="empty">
        <view class="empty-emoji">📦</view>
        <view class="empty-title">还没有登记过物品</view>
        <view class="empty-desc">捡到或丢了东西都可以先登记</view>
        <view class="empty-btn" @tap="onAdd">立即登记</view>
      </view>

      <view class="list" v-else>
        <view class="card" v-for="(it, i) in items" :key="it.id || i" @tap="onItem(it)">
          <view class="card-thumb" :style="{ background: it.bg }">
            <text class="card-emoji">{{ it.emoji }}</text>
            <view v-if="it.monitor" class="pulse-ring"></view>
          </view>
          <view class="card-info">
            <view class="card-name">{{ it.name }}</view>
            <view class="card-meta">{{ it.meta || it.category }}</view>
            <view class="card-date">{{ it.date }}</view>
          </view>
          <view class="card-right">
            <text class="badge" :class="it.badgeCls">{{ it.badge }}</text>
            <!-- 一键挂失：仅"已注册"状态可点击 -->
            <view
              v-if="it.status === 'registered'"
              class="report-btn"
              @tap.stop="onReportLost(it)"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              一键挂失
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部悬浮登记按钮 -->
    <view class="fab safe-bottom" @tap="onAdd">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      <text class="fab-text">登记新物品</text>
    </view>

  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getList, getStats, markLost } from '../../api/items'
import { userStore } from '../../store/user'

const tabs = ['全部', '已注册', '已丢失', '已匹配', '已归还']
const activeTab = ref(0)
const items = ref([])
const stats = ref({ total: 0, registered: 0, lost: 0, matched: 0, returned: 0, monitoring: 0 })

// 免费用户挂失试用次数（按日重置）
const FREE_LOST_TRIAL_KEY = 'free_lost_trial_date'
function getTrialRemaining() {
  const today = new Date().toDateString()
  const cached = uni.getStorageSync(FREE_LOST_TRIAL_KEY)
  if (cached && cached.date === today) return cached.remaining
  return 1  // 每日 1 次
}
function consumeTrial() {
  const today = new Date().toDateString()
  const remaining = getTrialRemaining() - 1
  uni.setStorageSync(FREE_LOST_TRIAL_KEY, { date: today, remaining: Math.max(0, remaining) })
  return remaining
}

const statusMap = {
  registered: { badge: '已注册', cls: 'badge-info' },
  lost: { badge: '已丢失', cls: 'badge-error' },
  matched: { badge: '已匹配', cls: 'badge-success' },
  returned: { badge: '已归还', cls: 'badge-muted' }
}

function mapItem(it) {
  const s = statusMap[it.status] || { badge: it.status, cls: 'badge-muted' }
  return {
    ...it,
    meta: [it.brand, it.color].filter(Boolean).join(' | ') || it.category,
    badge: s.badge,
    badgeCls: s.cls,
    date: formatDate(it.registeredAt || it.createdAt),
    monitor: !!it.monitor,
    bg: it.bg || `linear-gradient(135deg, ${bgFrom(it.id)}, ${bgTo(it.id)})`
  }
}
function bgFrom(id) {
  const palettes = [
    ['#FEF3C7', '#FDE68A'],
    ['#DBEAFE', '#BFDBFE'],
    ['#D1FAE5', '#A7F3D0'],
    ['#FCE7F3', '#FBCFE8']
  ]
  const idx = (id || '').charCodeAt(2) % palettes.length
  return palettes[idx][0]
}
function bgTo(id) {
  const palettes = [
    ['#FEF3C7', '#FDE68A'],
    ['#DBEAFE', '#BFDBFE'],
    ['#D1FAE5', '#A7F3D0'],
    ['#FCE7F3', '#FBCFE8']
  ]
  const idx = (id || '').charCodeAt(2) % palettes.length
  return palettes[idx][1]
}

function formatDate(val) {
  if (!val) return ''
  if (typeof val === 'number') {
    const d = new Date(val)
    return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  }
  return val.split(' ')[0]
}

async function load() {
  // 未登录：跳过请求（避免未登录 Tab 切换时刷 401 报错）
  if (!userStore.isLoggedIn.value) {
    items.value = []
    stats.value = { total: 0, registered: 0, lost: 0, matched: 0, returned: 0, monitoring: 0 }
    return
  }
  try {
    const statusKey = tabs[activeTab.value]
    const [listRes, statsRes] = await Promise.all([
      getList({ status: statusKey }).catch(() => ({ data: [] })),
      getStats().catch(() => ({ data: { total: 0, registered: 0, lost: 0, matched: 0, returned: 0, monitoring: 0 } }))
    ])
    items.value = ((listRes && listRes.data) || []).map(mapItem)
    if (statsRes && statsRes.data) stats.value = statsRes.data
  } catch (_) {
    items.value = []
  }
}

watch(activeTab, load)
onShow(() => { load() })

const nav = (url) => { if (url) uni.navigateTo({ url }) }
const onFilter = () => nav('/pages/item-filter/item-filter')
const onItem = (it) => nav('/pages/item-detail/item-detail?id=' + it.id)
const onAdd = () => nav('/pages/register-photo-guide/register-photo-guide')

// 一键挂失：引导到完整挂失页面填写详细丢失信息
const onReportLost = (it) => {
  uni.navigateTo({ url: '/pages/mark-lost/mark-lost?id=' + it.id })
}
</script>

<style scoped>
.page-root {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: calc(env(safe-area-inset-bottom) + 100px);
  background: var(--grad-fresh, #F2F5F7);
}

/* 顶部 */
.top-bar { padding: 18px 16px 8px; display: flex; align-items: flex-start; justify-content: space-between; }
.title-wrap { flex: 1; }
.title { font-family: var(--campus-font-title); font-size: 22px; font-weight: 800; color: #1A202C; letter-spacing: -.02em; display: block; }
.title-sub { font-size: 12px; color: #6B7685; margin-top: 2px; }
.top-right { display: flex; align-items: center; gap: 8px; }
.icon-btn { width: 38px; height: 38px; border-radius: 50%; background: var(--glass-strong); border: 1px solid var(--glass-border); display: flex; align-items: center; justify-content: center; color: #4A5565; }

/* 标签 */
.tabs { white-space: nowrap; padding: 6px 16px 14px; }
.tabs::-webkit-scrollbar { display: none; }
.tab { display: inline-block; padding: 8px 16px; border-radius: 9999px; font-size: 13px; font-weight: 500; color: #6B7685; background: var(--glass-strong); border: 1px solid var(--glass-border); margin-right: 8px; }
.tab--active { background: rgba(10,186,181,.12); color: var(--campus-primary); border-color: rgba(10,186,181,.35); }

/* 列表 */
.content { padding: 0 16px; }
.empty { padding: 60px 24px; text-align: center; }
.empty-emoji { font-size: 56px; margin-bottom: 12px; }
.empty-title { font-size: 16px; font-weight: 700; color: #1A202C; margin-bottom: 6px; }
.empty-desc { font-size: 13px; color: #6B7685; line-height: 1.5; }

.list { display: flex; flex-direction: column; gap: 10px; }
.card { display: flex; gap: 12px; padding: 12px; align-items: center; border-radius: 16px; background: #FFF; border: 1px solid var(--campus-border); }
.card:active { transform: scale(.98); transition: transform .12s; }
.card-thumb { position: relative; width: 60px; height: 60px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.card-emoji { font-size: 28px; line-height: 1; }
.pulse-ring { position: absolute; inset: -3px; border-radius: 16px; border: 2px solid rgba(245,158,11,.5); animation: pulse-ring 2s ease infinite; }
@keyframes pulse-ring { 0% { transform: scale(1); opacity: .5; } 100% { transform: scale(1.18); opacity: 0; } }

.card-info { flex: 1; min-width: 0; }
.card-name { font-size: 15px; font-weight: 600; color: #2D3748; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-meta { font-size: 12px; color: #9AA3AE; margin-top: 3px; }
.card-date { font-size: 11px; color: #CDD3D9; margin-top: 2px; }

.card-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
.badge { display: inline-flex; align-items: center; font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 8px; white-space: nowrap; }
.badge-info { background: rgba(59,130,246,.1); color: #3B82F6; }
.badge-error { background: rgba(239,68,68,.1); color: #EF4444; }
.badge-success { background: rgba(34,197,94,.1); color: #22C55E; }
.badge-muted { background: #F0F3F5; color: #9AA3AE; }

.report-btn { display: flex; align-items: center; gap: 3px; padding: 5px 10px; background: rgba(239,68,68,.08); color: #EF4444; border: 1px solid rgba(239,68,68,.18); border-radius: 8px; font-size: 11px; font-weight: 600; }
.report-btn:active { background: rgba(239,68,68,.18); }

/* 悬浮按钮 */
.fab { position: fixed; bottom: calc(env(safe-area-inset-bottom) + 64px); left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 13px 28px; border-radius: 9999px; background: var(--grad-primary); color: #FFF; font-size: 15px; font-weight: 600; box-shadow: 0 10px 26px rgba(10,186,181,.34); z-index: 40; }
.fab:active { transform: translateX(-50%) scale(.96); }
.fab-text { color: #FFF; }

.empty-btn {
  margin-top: 20px;
  padding: 10px 32px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #0ABAB5 0%, #16C7C1 100%);
  color: #FFF;
  font-size: 14px;
  font-weight: 600;
  display: inline-block;
}
</style>