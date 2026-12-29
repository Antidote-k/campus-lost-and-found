<template>
  <view class="page-shell am-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="AI 监控" />

    <view class="content">
      <!-- 紧凑状态条 -->
      <view class="status-bar">
        <view class="status-left">
          <view :class="['status-dot', isRunning ? 'status-dot--active' : 'status-dot--paused']"></view>
          <text class="status-text">{{ isRunning ? '运行中' : '已暂停' }}</text>
          <text class="status-count">{{ items.length }} 件物品</text>
        </view>
        <view v-if="isMember" class="member-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <text class="member-badge-text">会员 {{ memberExpireDate }} 到期</text>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="items.length === 0" class="empty-state">
        <view class="empty-icon-wrap">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="1.5" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </view>
        <text class="empty-title">还没有监控任何物品</text>
        <text class="empty-desc">添加你丢失的物品，AI 会自动在公共池中帮你持续比对</text>
        <view class="btn-gradient" @tap="goAddMonitor" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:14px 48px;border-radius:12px;margin-top:20px;">
          <text style="color:#FFF;font-size:15px;font-weight:600;">+ 添加监控</text>
        </view>
        <view class="empty-tip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          <text class="empty-tip-text">免费用户最多登记 <text style="color:#D97706;font-weight:600;">5</text> 件物品进行 AI 监控，会员不限量</text>
        </view>
      </view>

      <!-- 监控列表 -->
      <view v-else class="section">
        <view class="section-header">
          <text class="section-title">监控中的物品</text>
          <text class="section-action" @tap="goMatchRecords">匹配记录 ›</text>
        </view>

        <view class="item-list">
          <view
            v-for="(item, index) in items"
            :key="index"
            class="item-card"
            @tap="goItemDetail(item)"
          >
            <view :class="['item-icon', `item-icon--${item.status}`]">
              <svg v-if="item.type === 'bag'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 00-8 0v2"/></svg>
              <svg v-else-if="item.type === 'card'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/></svg>
              <svg v-else-if="item.type === 'book'" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
              <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 00-8 0v2"/></svg>
            </view>

            <view class="item-body">
              <view class="item-name-row">
                <text class="item-name">{{ item.name }}</text>
                <view :class="['status-tag', `status-tag--${item.status}`]">
                  <text class="status-tag-text">{{ statusLabel(item.status) }}</text>
                </view>
              </view>
              <text class="item-meta">已监控 {{ item.days }} 天 · 比对 {{ item.comparisons.toLocaleString() }} 次</text>
              <view v-if="item.lastMatchScore !== null" class="item-last-match">
                <text class="item-last-match-text">最近匹配度 {{ item.lastMatchScore }}%</text>
                <text :class="['item-last-match-time', item.lastMatchTimeHighlight ? 'highlight' : '']">{{ item.lastMatchTime }}</text>
              </view>
            </view>

            <view class="item-arrow">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>
            </view>
          </view>
        </view>

        <!-- 底部操作 -->
        <view class="bottom-actions">
          <view class="btn-gradient btn-add" @tap="goAddMonitor">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            <text class="btn-add-text">添加监控</text>
          </view>
          <view v-if="isRunning" class="btn-danger-ghost" @tap="confirmPauseAll">
            <text>暂停全部监控</text>
          </view>
          <view v-else class="btn-primary-ghost" @tap="resumeAll">
            <text>恢复全部监控</text>
          </view>
        </view>

        <!-- 底部说明 -->
        <view class="footer-hint">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          <text class="footer-hint-text">AI 持续比对新捡到的物品，发现高匹配会立即通知你</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { userStore } from '../../store/user'
import { getMonitoredItems, pauseMonitor, resumeMonitor } from '../../api/match'
import { requireMember } from '../../utils/memberGate'

const isRunning = ref(true)
const isMember = computed(() => userStore.isMember.value)
const memberExpireDate = computed(() => {
  const exp = userStore.state.userInfo && userStore.state.userInfo.memberExpire
  if (!exp) return ''
  const m = exp.match(/(\d{4})-(\d{1,2})-(\d{1,2})/)
  return m ? `${parseInt(m[2], 10)}月${parseInt(m[3], 10)}日` : exp
})

const items = ref([])

// 拉取监控项（已登记且开启监控的物品）
function load() {
  getMonitoredItems().then(({ data }) => {
    items.value = (data || []).map((it) => ({
      ...it,
      lastMatchTimeHighlight: !!it.lastMatchScore && it.lastMatchScore >= 85
    }))
  })
}
onLoad(() => {
  if (!requireMember('/pages/home/home', 'replace')) return
  load()
})

function statusLabel(status) {
  const map = { monitoring: '监控中', matching: '匹配中', found: '已找到', paused: '已暂停' }
  return map[status] || '未知'
}

function goBack() { uni.navigateBack() }
function goAddMonitor() {
  uni.navigateTo({ url: '/pages/register-photo-guide/register-photo-guide' })
}
function goItemDetail(item) {
  uni.navigateTo({
    url: `/pages/monitor-item-detail/monitor-item-detail?id=${item.id}&name=${encodeURIComponent(item.name)}`
  })
}
function goMatchRecords() {
  uni.navigateTo({ url: '/pages/match-records/match-records' })
}
function confirmPauseAll() {
  uni.showModal({
    title: '确认暂停',
    content: '暂停后 AI 将停止对所有物品的比对，你可以随时恢复。',
    confirmText: '确认暂停',
    cancelText: '再想想',
    success: (res) => {
      if (res.confirm) {
        items.value.forEach(it => { if (it.id) pauseMonitor(it.id) })
        items.value = items.value.map(it => ({ ...it, status: 'paused' }))
        isRunning.value = false
        uni.showToast({ title: '已全部暂停', icon: 'none' })
      }
    }
  })
}
function resumeAll() {
  items.value.forEach(it => { if (it.id) resumeMonitor(it.id) })
  items.value = items.value.map(it => ({ ...it, status: 'monitoring' }))
  isRunning.value = true
  uni.showToast({ title: '监控已恢复', icon: 'success' })
}
</script>

<style scoped>
.am-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

/* 状态条 */
.status-bar {
  margin: 12px 0 0;
  padding: 12px 16px;
  background: #FFF;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.status-left { display: flex; align-items: center; gap: 8px; }
.status-dot { width: 10px; height: 10px; border-radius: 50%; background: #9AA3AE; }
.status-dot--active { background: #22C55E; box-shadow: 0 0 0 3px rgba(34,197,94,.2); }
.status-dot--paused { background: #F59E0B; box-shadow: 0 0 0 3px rgba(245,158,11,.2); }
.status-text { font-size: 14px; font-weight: 600; color: #1A202C; }
.status-count { font-size: 12px; color: #6B7685; background: #F7F9FA; padding: 2px 8px; border-radius: 6px; }
.member-badge { display: flex; align-items: center; gap: 4px; padding: 4px 10px; background: rgba(245,158,11,.08); border-radius: 6px; }
.member-badge-text { font-size: 11px; color: #F59E0B; font-weight: 500; }

/* 空状态 */
.empty-state { display: flex; flex-direction: column; align-items: center; padding: 60px 24px 40px; }
.empty-icon-wrap { width: 80px; height: 80px; background: #F7F9FA; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; }
.empty-title { font-size: 17px; font-weight: 600; color: #1A202C; margin-bottom: 8px; }
.empty-desc { font-size: 14px; color: #6B7685; text-align: center; line-height: 1.6; margin-bottom: 16px; }
.empty-tip { margin-top: 24px; display: flex; align-items: flex-start; gap: 8px; max-width: 280px; }
.empty-tip-text { font-size: 12px; color: #9AA3AE; line-height: 1.6; }

/* 列表区 */
.section { padding-top: 16px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.section-title { font-size: 15px; font-weight: 600; color: #1A202C; }
.section-action { font-size: 13px; color: var(--campus-primary); font-weight: 500; }

.item-list { background: #FFF; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.item-card { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #F0F3F5; }
.item-card:last-child { border-bottom: none; }
.item-card:active { background: #F7F9FA; }

.item-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #9AA3AE; background: #F7F9FA; }
.item-icon--found { color: #22C55E; background: rgba(34,197,94,.08); }
.item-icon--matching { color: #F59E0B; background: rgba(245,158,11,.08); }
.item-icon--monitoring { color: #3B82F6; background: rgba(59,130,246,.08); }
.item-icon--paused { color: #9AA3AE; background: #F7F9FA; }

.item-body { flex: 1; min-width: 0; }
.item-name-row { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.item-name { font-size: 14px; font-weight: 600; color: #1A202C; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status-tag { padding: 2px 8px; border-radius: 6px; flex-shrink: 0; }
.status-tag--found { background: rgba(34,197,94,.1); }
.status-tag--matching { background: rgba(245,158,11,.1); }
.status-tag--monitoring { background: rgba(59,130,246,.1); }
.status-tag--paused { background: #F7F9FA; }
.status-tag-text { font-size: 11px; font-weight: 500; }
.status-tag--found .status-tag-text { color: #22C55E; }
.status-tag--matching .status-tag-text { color: #F59E0B; }
.status-tag--monitoring .status-tag-text { color: #3B82F6; }
.status-tag--paused .status-tag-text { color: #9AA3AE; }

.item-meta { font-size: 12px; color: #6B7685; display: block; margin-top: 2px; }
.item-last-match { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.item-last-match-text { font-size: 11px; color: var(--campus-primary); font-weight: 500; }
.item-last-match-time { font-size: 11px; color: #9AA3AE; }
.item-last-match-time.highlight { color: var(--campus-primary); }

.item-arrow { flex-shrink: 0; display: flex; align-items: center; }

/* 底部操作 */
.bottom-actions { display: flex; gap: 12px; margin-top: 20px; padding-bottom: 8px; }
.btn-add { display: flex; align-items: center; justify-content: center; gap: 6px; flex: 1; height: 44px; border-radius: 10px; }
.btn-add-text { font-size: 14px; }
.btn-danger-ghost { flex: 1; height: 44px; display: flex; align-items: center; justify-content: center; background: transparent; color: #EF4444; font-size: 13px; font-weight: 500; border: 1px solid rgba(239,68,68,.2); border-radius: 10px; }
.btn-primary-ghost { flex: 1; height: 44px; display: flex; align-items: center; justify-content: center; background: transparent; color: var(--campus-primary); font-size: 13px; font-weight: 500; border: 1px solid rgba(10,186,181,.2); border-radius: 10px; }

.footer-hint { display: flex; align-items: center; gap: 6px; padding: 16px 4px 8px; justify-content: center; }
.footer-hint-text { font-size: 11px; color: #9AA3AE; line-height: 1.5; }
</style>
