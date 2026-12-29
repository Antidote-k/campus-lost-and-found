<template>
  <view class="page-shell dr-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="草稿箱" />
    <view class="content">
      <view class="hint">3 个草稿待完善</view>
      <view class="list">
        <view class="card glass-card" v-for="(d, i) in drafts" :key="i">
          <view class="card-top">
            <view class="card-thumb" :style="{ background: d.bg }"><text class="card-emoji">{{ d.emoji }}</text></view>
            <view class="card-info">
              <view class="card-name">{{ d.name }}</view>
              <view class="card-date">{{ d.date }}</view>
            </view>
          </view>
          <view class="progress">
            <view class="progress-track"><view class="progress-fill" :class="d.cls" :style="{ width: d.pct }"></view></view>
            <view class="progress-label"><text>信息完成度</text><text :class="['pct', d.cls]">{{ d.pct }}</text></view>
          </view>
          <view class="warning">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            {{ d.miss }}
          </view>
          <view class="actions">
            <button class="btn-edit" @tap="onEdit(d)">继续编辑</button>
            <button class="btn-delete" @tap="onDelete(d)">删除</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getList } from '../../api/items'

// TODO: 后续接入后端草稿 API（当前 items API 的 STATUS_MAP 不含 draft 状态）
// 过渡方案：优先从 localStorage 读取，其次尝试 API 加载，最后使用硬编码 mock 数据兜底
const STORAGE_KEY = 'item_drafts'
const DEFAULT_DRAFTS = [
  { name: '校园卡', date: '保存于 今天 10:30', emoji: '🪪', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', pct: '75%', cls: 'hi', miss: '缺少：特征描述' },
  { name: '黑色双肩包', date: '保存于 昨天 16:45', emoji: '🎒', bg: 'linear-gradient(135deg,#FFF7ED,#FED7AA)', pct: '50%', cls: 'mid', miss: '缺少：预估价格、特征描述' },
  { name: 'AirPods Pro', date: '保存于 3天前', emoji: '🎧', bg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', pct: '25%', cls: 'low', miss: '缺少：品牌型号、颜色、预估价格、特征描述' }
]

function loadFromStorage() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (raw && Array.isArray(raw) && raw.length) return raw
  } catch (e) { /* ignore */ }
  return null
}

function saveToStorage(list) {
  try { uni.setStorageSync(STORAGE_KEY, list) } catch (e) { /* ignore */ }
}

const drafts = ref(loadFromStorage() || [])

onLoad(async () => {
  try {
    const res = await getList()
    const items = (res && res.data) || []
    // 筛选出未完成的信息（registered 状态且缺少关键字段）
    const draftItems = items.filter(it => it.status === 'registered').map(it => ({
      name: it.name || '未命名',
      date: '保存于 ' + (it.registeredAt || it.createdAt || ''),
      emoji: it.emoji || '📦',
      bg: it.bg || 'linear-gradient(135deg,#ECFDF5,#D1FAE5)',
      pct: calcPct(it),
      cls: calcCls(it),
      miss: calcMissing(it)
    }))
    if (draftItems.length > 0) {
      drafts.value = draftItems
      saveToStorage(draftItems)
    }
  } catch (_) { /* fallback to localStorage or defaults */ }

  // 兜底：如果仍未加载到数据，使用 localStorage 或默认 mock
  if (!drafts.value.length) {
    const stored = loadFromStorage()
    drafts.value = stored && stored.length ? stored : DEFAULT_DRAFTS
    if (!stored) saveToStorage(DEFAULT_DRAFTS)
  }
})

// 根据物品字段计算完成度
function calcPct(it) {
  let filled = 0
  const fields = ['name', 'category', 'brand', 'color', 'desc']
  fields.forEach(f => { if (it[f]) filled++ })
  return Math.round((filled / fields.length) * 100) + '%'
}
function calcCls(it) {
  const pct = parseInt(calcPct(it))
  return pct >= 75 ? 'hi' : pct >= 50 ? 'mid' : 'low'
}
function calcMissing(it) {
  const missing = []
  if (!it.category) missing.push('分类')
  if (!it.brand) missing.push('品牌型号')
  if (!it.color) missing.push('颜色')
  if (!it.desc) missing.push('特征描述')
  return missing.length ? '缺少：' + missing.join('、') : '信息已完善'
}

const onEdit = (d) => uni.navigateTo({ url: '/pages/register-edit/register-edit?name=' + encodeURIComponent(d.name) })
const onDelete = (d) => uni.showModal({
  title: '删除草稿',
  content: '确定删除「' + d.name + '」吗？',
  success: (r) => { if (r.confirm) { drafts.value = drafts.value.filter((x) => x.name !== d.name); saveToStorage(drafts.value) } }
})
</script>

<style scoped>
.dr-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }
.hint { font-size: 13px; color: #6B7685; padding: 4px 2px 14px; }
.list { display: flex; flex-direction: column; gap: 12px; }
.card { border-radius: 16px; padding: 16px; }
.card-top { display: flex; gap: 14px; margin-bottom: 14px; }
.card-thumb { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.card-emoji { font-size: 26px; }
.card-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.card-name { font-size: 15px; font-weight: 600; color: #2D3748; }
.card-date { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.progress { margin-bottom: 12px; }
.progress-track { height: 6px; border-radius: 3px; background: var(--campus-neutral-100); overflow: hidden; margin-bottom: 6px; }
.progress-fill { height: 100%; border-radius: 3px; }
.progress-fill.hi { background: #22C55E; }
.progress-fill.mid { background: #F59E0B; }
.progress-fill.low { background: #EF4444; }
.progress-label { display: flex; justify-content: space-between; font-size: 12px; color: #6B7685; }
.pct { font-weight: 700; }
.pct.hi { color: #22C55E; }
.pct.mid { color: #F59E0B; }
.pct.low { color: #EF4444; }
.warning { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #F59E0B; margin-bottom: 14px; }
.warning svg { flex-shrink: 0; }
.actions { display: flex; gap: 10px; }
.btn-edit { flex: 1; display: flex; align-items: center; justify-content: center; padding: 11px; border-radius: 12px; background: var(--grad-primary); color: #FFF; font-size: 14px; font-weight: 600; min-height: 44px; box-shadow: 0 6px 16px rgba(10,186,181,.24); }
.btn-delete { padding: 11px 18px; border-radius: 12px; background: var(--campus-neutral-100); color: #6B7685; font-size: 14px; font-weight: 500; min-height: 44px; }
button { border: none; background: none; -webkit-appearance: none; }
</style>
