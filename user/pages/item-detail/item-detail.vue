<template>
  <view class="page-shell id-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="物品详情" />
    <view class="content">
      <!-- 照片 -->
      <view class="photo glass-card">
        <text class="photo-emoji">{{ item.emoji || '📦' }}</text>
      </view>

      <!-- 信息 -->
      <view class="info glass-card">
        <view class="info-row" v-for="(r, i) in info" :key="i">
          <text class="info-label">{{ r.label }}</text>
          <text class="info-value">{{ r.value }}</text>
        </view>
      </view>

      <!-- 状态跟踪 -->
      <view class="section-title">状态跟踪</view>
      <view class="timeline">
        <view class="tl-item" v-for="(s, i) in steps" :key="i">
          <view class="tl-dot" :class="s.cls"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></view>
          <view class="tl-content">
            <view class="tl-label" :class="{ 'is-current': s.cls === 'tl-dot-current', 'is-pending': s.cls === 'tl-dot-pending' }">{{ s.label }}</view>
            <view class="tl-date">{{ s.date }}</view>
          </view>
        </view>
      </view>

      <!-- 匹配记录（仅已丢失/监控中/已匹配时显示） -->
      <view v-if="item.status === 'lost' || item.status === 'matched' || item.monitor" class="match glass-card">
        <view class="match-hd">
          <text class="match-hd-title">匹配记录</text>
          <view class="score-tag" v-if="item.status === 'matched'">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            高匹配
          </view>
          <view class="score-tag" v-else>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            监控中
          </view>
        </view>
        <view class="match-item">
          <view class="match-thumb">{{ item.emoji || '📦' }}</view>
          <view class="match-info">
            <view class="match-name">{{ item.name || '物品' }}（公共池匹配）</view>
            <view class="match-meta">{{ item.lostPlace || '未知地点' }} · {{ item.lostTime || '等待中' }}</view>
          </view>
          <text class="badge badge-success" v-if="item.status === 'matched'">高匹配</text>
          <text class="badge badge-warning" v-else>监控中</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="action-bar safe-bottom">
      <button class="bb bb-edit" @tap="onEdit">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        编辑
      </button>
      <button class="bb bb-lost" @tap="onLost">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        标记丢失
      </button>
      <button class="bb bb-delete" @tap="onDelete">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        删除
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getDetail } from '../../api/items'

const item = ref({})
const info = ref([])
const steps = ref([])
const itemId = ref('')
const loadError = ref(false)

onLoad(async (query) => {
  try {
    const id = query?.id || query?.name  // 兼容 name 参数（部分页面以 name 当作标识）
    if (!id) return
    itemId.value = id
    const res = await getDetail(id)
    const data = (res && res.data) || {}
    item.value = data

    // 信息行
    info.value = [
      { label: '品牌/型号', value: [data.brand, data.category].filter(Boolean).join(' ') || '未填写' },
      { label: '颜色', value: data.color || '未填写' },
      { label: '预估价格', value: data.price ? `¥${data.price.toLocaleString()}` : '未估价' },
      { label: '注册时间', value: data.registeredAt || formatDate(data.createdAt) }
    ]

    // 状态时间线（根据当前状态动态生成）
    const tlBase = [
      { label: '已注册', date: formatDate(data.registeredAt || data.createdAt), cls: 'tl-dot-done' }
    ]
    if (data.status === 'lost' || data.status === 'matched' || data.status === 'returned') {
      tlBase.push({ label: '已丢失', date: data.lostTime || '', cls: 'tl-dot-done' })
    }
    if (data.monitor) {
      tlBase.push({ label: 'AI 监控中', date: data.lostTime ? `${data.lostTime} 开始` : '', cls: 'tl-dot-current' })
    }
    if (data.status === 'matched') {
      tlBase.push({ label: '已匹配', date: '等待确认领取', cls: 'tl-dot-current' })
    }
    if (data.status === 'returned') {
      tlBase.push({ label: '已归还', date: '', cls: 'tl-dot-done' })
    }
    if (!data.monitor && data.status === 'registered') {
      tlBase.push({ label: '等待标记丢失', date: '', cls: 'tl-dot-pending' })
    }
    steps.value = tlBase
  } catch (e) {
    console.error('[item-detail] onLoad failed:', e)
    loadError.value = true
    uni.showToast({ title: '加载物品详情失败', icon: 'none' })
  }
})

function formatDate(val) {
  if (!val) return ''
  if (typeof val === 'number') {
    const d = new Date(val)
    return `${d.getMonth()+1}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
  }
  return val
}

const onEdit = () => uni.navigateTo({ url: '/pages/item-edit/item-edit?id=' + itemId.value })
const onLost = () => uni.navigateTo({ url: '/pages/mark-lost/mark-lost?id=' + itemId.value })
const onDelete = () => uni.navigateTo({ url: '/pages/delete-item-confirm/delete-item-confirm?id=' + itemId.value })
</script>

<style scoped>
.id-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px calc(110px + env(safe-area-inset-bottom)); }
.section-title { font-size: 16px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); padding: 4px 2px 12px; }

.photo { margin-bottom: 12px; height: 200px; border-radius: 20px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.photo-emoji { font-size: 72px; }

.info { border-radius: 16px; overflow: hidden; margin-bottom: 18px; }
.info-row { display: flex; justify-content: space-between; padding: 14px 16px; }
.info-row:not(:last-child) { border-bottom: 1px solid var(--campus-neutral-100); }
.info-label { font-size: 13px; color: #6B7685; }
.info-value { font-size: 14px; font-weight: 500; color: #2D3748; }

.timeline { padding: 0 2px 18px; }
.tl-item { display: flex; gap: 14px; position: relative; padding-bottom: 18px; }
.tl-item:last-child { padding-bottom: 0; }
.tl-item:not(:last-child)::before { content: ''; position: absolute; left: 11px; top: 26px; bottom: 0; width: 1.5px; background: var(--campus-neutral-200); }
.tl-dot { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; z-index: 1; }
.tl-dot svg { width: 12px; height: 12px; }
.tl-dot-done { background: rgba(34,197,94,.12); color: #22C55E; }
.tl-dot-current { background: var(--campus-primary); color: #FFF; box-shadow: 0 0 0 4px rgba(10,186,181,.12); }
.tl-dot-pending { background: var(--campus-neutral-100); color: #CDD3D9; }
.tl-content { flex: 1; }
.tl-label { font-size: 14px; font-weight: 500; color: #2D3748; }
.tl-label.is-current { color: var(--campus-primary); }
.tl-label.is-pending { color: #9AA3AE; }
.tl-date { font-size: 11px; color: #9AA3AE; margin-top: 2px; }

.match { border-radius: 16px; padding: 14px; }
.match-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.match-hd-title { font-size: 15px; font-weight: 700; color: #1A202C; }
.score-tag { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 9999px; background: rgba(34,197,94,.12); color: #22C55E; font-size: 13px; font-weight: 700; }
.match-item { display: flex; gap: 12px; align-items: center; padding-top: 10px; border-top: 1px solid var(--campus-neutral-100); }
.match-thumb { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg,#ECFDF5,#D1FAE5); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.match-info { flex: 1; min-width: 0; }
.match-name { font-size: 14px; font-weight: 500; color: #2D3748; }
.match-meta { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.badge { display: inline-flex; align-items: center; font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 8px; white-space: nowrap; }
.badge-success { background: rgba(34,197,94,.1); color: #22C55E; }
.badge-warning { background: rgba(245,158,11,.12); color: #F59E0B; }

.action-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; display: flex; gap: 10px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); border-top: 1px solid var(--glass-border); backdrop-filter: blur(14px); z-index: 50; }
.bb { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 12px 8px; border-radius: 12px; font-size: 14px; font-weight: 600; min-height: 48px; }
.bb-edit { background: var(--campus-neutral-100); color: #4A5565; }
.bb-lost { background: rgba(245,158,11,.12); color: #F59E0B; }
.bb-delete { background: rgba(239,68,68,.1); color: #EF4444; }
button { border: none; background: none; -webkit-appearance: none; }
</style>
