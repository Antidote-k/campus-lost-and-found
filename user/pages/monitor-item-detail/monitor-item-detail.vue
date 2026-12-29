<template>
  <view class="page">
    <app-header title="监控详情">
      <template #right>
        <view class="nav-action" @tap="toggleMenu">⋮</view>
      </template>
    </app-header>

    <!-- ===== 物品头部（大图标 + 名称 + 状态） ===== -->
    <view class="item-header">
      <view :class="['item-avatar', `item-avatar--${item.status}`]">
        <svg v-if="item.type === 'bag'" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 00-8 0v2"/></svg>
        <svg v-else-if="item.type === 'card'" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/></svg>
        <svg v-else-if="item.type === 'book'" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
        <svg v-else width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 00-8 0v2"/></svg>
      </view>
      <text class="item-name">{{ item.name }}</text>
      <view :class="['status-badge', `status-badge--${item.status}`]">
        <text class="status-badge-text">{{ statusLabel(item.status) }}</text>
      </view>
    </view>

    <!-- ===== 监控数据卡片 ===== -->
    <view class="stats-grid">
      <view class="stat-cell">
        <text class="stat-value">{{ item.days }}</text>
        <text class="stat-label">监控天数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-cell">
        <text class="stat-value">{{ item.comparisons.toLocaleString() }}</text>
        <text class="stat-label">比对次数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-cell">
        <text class="stat-value">{{ item.matchCount }}</text>
        <text class="stat-label">匹配次数</text>
      </view>
    </view>

    <!-- ===== 最近活动 ===== -->
    <view class="section">
      <text class="section-title">最近活动</text>
      <view class="activity-card">
        <view class="activity-row">
          <text class="activity-label">最后检查时间</text>
          <text class="activity-value">{{ item.lastCheckTime }}</text>
        </view>
        <view class="activity-row">
          <text class="activity-label">最近匹配度</text>
          <text :class="['activity-value', item.lastMatchScore >= 80 ? 'score-high' : item.lastMatchScore >= 50 ? 'score-mid' : 'score-low']">
            {{ item.lastMatchScore !== null ? item.lastMatchScore + '%' : '--' }}
          </text>
        </view>
        <view class="activity-row">
          <text class="activity-label">创建时间</text>
          <text class="activity-value">{{ item.createdAt }}</text>
        </view>
      </view>
    </view>

    <!-- ===== 该物品的匹配记录（精简列表） ===== -->
    <view class="section">
      <view class="section-header-row">
        <text class="section-title">匹配记录</text>
        <text class="section-more" @tap="goFullRecords">查看全部 ›</text>
      </view>

      <!-- 有记录时 -->
      <view v-if="matchList.length > 0" class="match-list">
        <view
          v-for="(m, i) in matchList"
          :key="i"
          class="match-item"
          @tap="goMatchDetail(m)"
        >
          <view :class="['match-dot', `match-dot--${m.type}`]"></view>
          <view class="match-body">
            <view class="match-top">
              <text class="match-title">{{ m.title }}</text>
              <text :class="['match-score', `match-score--${m.type}`]">{{ m.score }}%</text>
            </view>
            <text class="match-time">{{ m.time }}</text>
          </view>
          <svg class="match-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
        </view>
      </view>

      <!-- 无记录时 -->
      <view v-else class="no-match-hint">
        <text class="no-match-text">暂无匹配记录，AI 正在持续比对中…</text>
      </view>
    </view>

    <!-- ===== 操作按钮组（固定底部） ===== -->
    <view class="action-bar">
      <button
        v-if="item.status !== 'paused'"
        class="action-btn action-btn--ghost"
        @tap="togglePause"
      >{{ item.status === 'found' ? '停止监控' : '暂停监控' }}</button>
      <button
        v-else
        class="action-btn action-btn--primary-outline"
        @tap="togglePause"
      >恢复监控</button>

      <button
        class="action-btn action-btn--danger"
        @tap="confirmCancel"
      >取消监控</button>
    </view>

    <!-- 底部安全区占位 -->
    <view style="height: 80px;"></view>

  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getMonitoredItems, getMatchHistory, pauseMonitor, resumeMonitor, cancelMonitor } from '../../api/match'

// ---------- 数据 ----------
const item = ref({
  id: '',
  name: '未选择物品',
  type: 'other',
  status: 'monitoring',  // monitoring | matching | found | paused
  days: 0,
  comparisons: 0,
  matchCount: 0,
  lastCheckTime: '--',
  lastMatchScore: null,
  createdAt: '--'
})

const matchList = ref([])

// ---------- 生命周期 ----------
onLoad((query) => {
  if (query?.name) {
    item.value.name = decodeURIComponent(query.name)
  }
  const qid = (query && query.id) || ''
  if (!qid) return
  // 按 id 从监控列表取真实数据（天数、比对次数、最近匹配分等）
  getMonitoredItems().then(({ data }) => {
    const hit = (data || []).find((m) => m.id === qid)
    if (hit) {
      item.value = {
        ...item.value,
        id: hit.id,
        name: hit.name || item.value.name,
        type: hit.type || item.value.type,
        status: hit.status || item.value.status,
        days: hit.days || item.value.days,
        comparisons: hit.comparisons || item.value.comparisons,
        lastMatchScore: hit.lastMatchScore != null ? hit.lastMatchScore : item.value.lastMatchScore,
        lastCheckTime: hit.lastMatchTime || item.value.lastCheckTime
      }
    }
  }).catch(err => console.warn('[monitor-item-detail] req failed:', err))
  // 匹配历史：语义引擎对该物品 × 公共池候选的真实评分排序
  getMatchHistory(qid).then(({ data }) => {
    const list = data || []
    matchList.value = list.map((h) => ({ ...h, matchId: h.poolId }))
    item.value.matchCount = list.length
  }).catch(err => console.warn('[monitor-item-detail] req failed:', err))
})

// ---------- 方法 ----------

function statusLabel(status) {
  const map = { monitoring: '监控中', matching: '匹配中', found: '已找到', paused: '已暂停' }
  return map[status] || '未知'
}

function goBack() { uni.navigateBack() }

function toggleMenu() {
  uni.showActionSheet({
    itemList: ['编辑监控条件', '分享此监控'],
    success: (e) => {
      if (e.tapIndex === 0) {
        uni.showToast({ title: '编辑功能开发中', icon: 'none' })
      }
    }
  })
}

function goFullRecords() {
  uni.navigateTo({ url: '/pages/match-records/match-records?itemId=' + item.value.id })
}

function goMatchDetail(m) {
  const matchId = m && (m.matchId || m.id) ? (m.matchId || m.id) : item.value.id
  uni.navigateTo({ url: '/pages/match-detail/match-detail?id=' + matchId })
}

function togglePause() {
  const id = item.value.id
  if (!id) return
  if (item.value.status === 'paused') {
    resumeMonitor(id).then(({ code }) => {
      if (code === 0) {
        item.value.status = 'monitoring'
        uni.showToast({ title: '监控已恢复', icon: 'success' })
      }
    })
  } else {
    pauseMonitor(id).then(({ code }) => {
      if (code === 0) {
        item.value.status = 'paused'
        uni.showToast({ title: '已暂停', icon: 'none' })
      }
    })
  }
}

function confirmCancel() {
  uni.showModal({
    title: '取消监控',
    content: `确定要取消对「${item.value.name}」的监控吗？取消后 AI 将不再为该物品进行比对。`,
    confirmText: '确认取消',
    confirmColor: '#EF4444',
    cancelText: '保留',
    success: (res) => {
      if (!res.confirm) return
      cancelMonitor(item.value.id).then(({ code }) => {
        if (code === 0) {
          uni.showToast({ title: '已取消监控', icon: 'none' })
          setTimeout(() => uni.navigateBack(), 1000)
        }
      })
    }
  })
}
</script>

<style scoped>
/* ========== 页面 ========== */
.page {
  min-height: 100vh;
  background: #F7F9FA;
  padding-bottom: env(safe-area-inset-bottom);
}

/* ========== 导航栏 ========== */
.nav-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: #FFF;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #F0F3F5;
}
.nav-back {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: #F0F3F5;
  display: flex; align-items: center; justify-content: center;
}
.nav-title {
  flex: 1; text-align: center;
  font-size: 17px; font-weight: 600; color: #1A202C;
}
.nav-action {
  width: 36px; height: 36px;
  font-size: 22px; color: #6B7685;
  display: flex; align-items: center; justify-content: center;
}

/* ========== 头部 ========== */
.item-header {
  display: flex; flex-direction: column; align-items: center;
  padding: 32px 16px 24px;
}
.item-avatar {
  width: 80px; height: 80px; border-radius: 20px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 16px;
}
.item-avatar--found { background: linear-gradient(135deg, #22C55E, #16A34A); }
.item-avatar--matching { background: linear-gradient(135deg, #F59E0B, #D97706); }
.item-avatar--monitoring { background: linear-gradient(135deg, #3B82F6, #2563EB); }
.item-avatar--paused { background: linear-gradient(135deg, #9AA3AE, #6B7685); }

.item-name {
  font-size: 20px; font-weight: 700; color: #1A202C;
  margin-bottom: 8px;
}
.status-badge {
  padding: 4px 14px; border-radius: 8px;
}
.status-badge--found { background: rgba(34,197,94,.1); }
.status-badge--matching { background: rgba(245,158,11,.1); }
.status-badge--monitoring { background: rgba(59,130,246,.1); }
.status-badge--paused { background: #F7F9FA; }
.status-badge-text {
  font-size: 13px; font-weight: 600;
}
.status-badge--found .status-badge-text { color: #22C55E; }
.status-badge--matching .status-badge-text { color: #F59E0B; }
.status-badge--monitoring .status-badge-text { color: #3B82F6; }
.status-badge--paused .status-badge-text { color: #9AA3AE; }

/* ========== 统计卡片 ========== */
.stats-grid {
  margin: 0 16px 20px;
  background: #FFF;
  border-radius: 14px;
  display: flex;
  align-items: center;
  padding: 20px 0;
  box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.stat-cell {
  flex: 1;
  display: flex; flex-direction: column; align-items: center;
}
.stat-value {
  font-size: 22px; font-weight: 700; color: #1A202C;
}
.stat-label {
  font-size: 11px; color: #9AA3AE; margin-top: 4px;
}
.stat-divider {
  width: 1px; height: 36px; background: #F0F3F5;
}

/* ========== 区块通用 ========== */
.section { margin: 0 16px 16px; }
.section-title {
  font-size: 15px; font-weight: 600; color: #1A202C;
  display: block; margin-bottom: 10px;
}
.section-header-row {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 10px;
}
.section-more {
  font-size: 13px; color: var(--campus-primary); font-weight: 500;
}

/* ========== 活动卡片 ========== */
.activity-card {
  background: #FFF; border-radius: 12px;
  padding: 4px 16px; box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.activity-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #F7F9FA;
}
.activity-row:last-child { border-bottom: none; }
.activity-label { font-size: 13px; color: #6B7685; }
.activity-value { font-size: 13px; color: #1A202C; font-weight: 500; }
.score-high { color: #22C55E !important; font-weight: 700 !important; }
.score-mid { color: #F59E0B !important; font-weight: 600; }
.score-low { color: #9AA3AE; }

/* ========== 匹配记录列表 ========== */
.match-list {
  background: #FFF; border-radius: 12px;
  overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.match-item {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #F7F9FA;
  transition: background 150ms ease;
}
.match-item:last-child { border-bottom: none; }
.match-item:active { background: #F7F9FA; }

.match-dot {
  width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
  margin-top: 2px;
}
.match-dot--success { background: #22C55E; }
.match-dot--warning { background: #F59E0B; }
.match-dot--low { background: #E4E8EC; }

.match-
.match-top {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 2px;
}
.match-title {
  font-size: 14px; font-weight: 500; color: #1A202C;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  padding-right: 8px;
}
.match-score {
  font-size: 13px; font-weight: 600; flex-shrink: 0;
}
.match-score--success { color: #22C55E; }
.match-score--warning { color: #F59E0B; }
.match-score--low { color: #9AA3AE; }
.match-time { font-size: 11px; color: #9AA3AE; }
.match-arrow { flex-shrink: 0; }

.no-match-hint {
  background: #FFF; border-radius: 12px;
  padding: 28px 16px; text-align: center;
  box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.no-match-text { font-size: 13px; color: #9AA3AE; }

/* ========== 底部操作栏 ========== */
.action-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  background: #FFF;
  border-top: 1px solid #F0F3F5;
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex; gap: 12px;
  z-index: 100;
}
.action-btn {
  flex: 1; height: 44px; border-radius: 10px;
  font-size: 14px; font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  border: none;
}
.action-btn--ghost {
  background: transparent;
  color: #6B7685;
  border: 1px solid #E4E8EC;
}
.action-btn--ghost:active { background: #F7F9FA; }
.action-btn--primary-outline {
  background: transparent;
  color: var(--campus-primary);
  border: 1px solid rgba(10,186,181,.3);
}
.action-btn--primary-outline:active { background: rgba(10,186,181,.06); }
.action-btn--danger {
  background: #EF4444; color: #FFF;
}
.action-btn--danger:active { background: #DC2626; }
</style>
