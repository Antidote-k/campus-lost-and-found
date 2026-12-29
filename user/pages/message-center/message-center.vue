<template>
  <view class="page-shell msg-root">
    <view class="ambient ambient--teal"></view>

    <view class="content">
      <!-- 顶部 -->
      <view class="header safe-top">
        <text class="header-title">消息</text>
        <view class="header-action" @tap="readAll">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          <text>全部已读</text>
        </view>
      </view>

      <!-- 分类卡片 -->
      <view class="cats">
        <view class="cat glass-card" :class="{ 'cat--locked': c.locked }" v-for="(c, i) in cats" :key="i" @tap="onCat(c)">
          <view v-if="c.badge" class="cat-badge">{{ c.badge }}</view>
          <view v-if="c.locked" class="cat-lock">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          </view>
          <view class="cat-icon" :style="{ background: c.bg, color: c.color }">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="c.path"/></svg>
          </view>
          <text class="cat-name">{{ c.name }}</text>
          <text v-if="c.locked" class="cat-lock-hint">会员专属</text>
        </view>
      </view>

      <!-- 最近消息 -->
      <view class="sec">
        <view class="sec-head">
          <text class="sec-title">最近消息</text>
          <text class="sec-more" @tap="onMore">查看全部</text>
        </view>

        <view class="msg-list">
          <view class="msg soft-card" v-for="(m, i) in msgs" :key="i" @tap="onMsg(m)">
            <view class="msg-icon" :style="{ background: m.bg, color: m.color }">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="m.path"/></svg>
            </view>
            <view class="msg-body">
              <text class="msg-title">{{ m.title }}</text>
              <text class="msg-desc">{{ m.desc }}</text>
            </view>
            <view class="msg-right">
              <text class="msg-time">{{ m.time }}</text>
              <view v-if="m.unread" class="dot"></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空态引导 -->
    <view v-if="msgs.length === 0" class="empty-guide">
      <view class="empty-guide__icon">🔔</view>
      <view class="empty-guide__title">暂时没有新消息</view>
      <view class="empty-guide__desc">有认领进展时会第一时间通知你</view>
      <view class="empty-guide__btn" @tap="goPool">去公共池看看</view>
    </view>

    <upload-fab />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getGroups, markAllRead } from '../../api/message'
import { userStore } from '../../store/user'
import { requireMember } from '../../utils/memberGate'
import UploadFab from '../../components/upload-fab.vue'

const goPool = () => uni.switchTab({ url: '/pages/public-pool/public-pool' })

const isMember = computed(() => userStore.isMember.value)

const TYPE_STYLE = {
  system:   { bg: 'rgba(59,130,246,.1)',  color: '#3B82F6', path: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
  activity: { bg: 'rgba(10,186,181,.1)',  color: '#0ABAB5', path: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>' },
  claim:    { bg: 'rgba(34,197,94,.1)',   color: '#22C55E', path: '<path d="M20 6L9 17l-5-5"/>' },
  match:    { bg: 'rgba(245,158,11,.1)',  color: '#F59E0B', path: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>' }
}
const LABELS = { system: '系统通知', activity: '活动通知', claim: '认领通知', match: '匹配通知' }

const cats = ref([])
const msgs = ref([])

onLoad(async () => {
  if (!requireLogin()) return
  const { data: groups } = await getGroups()
  const map = {}
  ;(groups || []).forEach(g => { map[g.type] = g })
  const order = ['match', 'system', 'activity']
  cats.value = order.map(t => {
    const g = map[t]
    const st = TYPE_STYLE[t] || TYPE_STYLE.system
    const locked = (t === 'match' && !isMember.value)
    return {
      name: g ? g.label : LABELS[t],
      type: t,
      badge: (g && g.unread && !locked) ? String(g.unread) : '',
      locked,
      bg: st.bg, color: st.color, path: st.path
    }
  })
  const all = []
  ;(groups || []).forEach(g => g.items.forEach(m => all.push(m)))
  all.sort((a, b) => b.id.localeCompare(a.id))
  msgs.value = all.slice(0, 5).map(m => {
    const st = TYPE_STYLE[m.type] || TYPE_STYLE.system
    return { ...m, bg: st.bg, color: st.color, path: st.path, desc: m.summary }
  })
})

const readAll = () => {
  markAllRead().then(() => {
    cats.value.forEach(c => { c.badge = '' })
    uni.showToast({ title: '已全部标记已读', icon: 'success' })
  })
}
const onCat = (c) => {
  if (c.type === 'match') {
    if (!isMember.value) { requireMember('/pages/message-center/message-center', 'push'); return }
    uni.navigateTo({ url: '/pages/match-notification/match-notification' })
  }
  else if (c.type === 'system') uni.navigateTo({ url: '/pages/system-notification/system-notification' })
  else uni.showToast({ title: c.name, icon: 'none' })
}
const onMore = () => uni.navigateTo({ url: '/pages/message-list/message-list' })
const onMsg = (m) => uni.navigateTo({ url: '/pages/message-detail/message-detail?id=' + m.id })
</script>

<style scoped>
.msg-root { background: transparent; }
.content { padding: 0 14px calc(env(safe-area-inset-bottom) + 60px); position: relative; z-index: 1; }

.header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 4px 14px;
}
.header-title { font-size: 22px; font-weight: 700; color: #1A202C; letter-spacing: -0.02em; }
.header-action {
  display: flex; align-items: center; gap: 4px;
  padding: 8px; color: #6B7685; font-size: 13px;
}

/* 分类卡片 */
.cats { display: flex; gap: 12px; padding-top: 2px; }
.cat {
  flex: 1; position: relative;
  padding: 18px 12px; border-radius: 16px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
}
.cat-badge {
  position: absolute; top: -6px; right: -6px;
  min-width: 20px; height: 20px; border-radius: 10px;
  background: #EF4444; color: #FFF; font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; padding: 0 6px;
}
.cat-icon {
  width: 44px; height: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.cat-name { font-size: 13px; font-weight: 600; color: #1A202C; }
.cat--locked { opacity: .5; }
.cat-lock { position: absolute; top: 8px; right: 8px; width: 22px; height: 22px; border-radius: 8px; background: rgba(255,255,255,.85); display: flex; align-items: center; justify-content: center; }

/* 分区 */
.sec { margin-top: 22px; }
.sec-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 4px 12px;
}
.sec-title { font-size: 16px; font-weight: 700; color: #1A202C; }
.sec-more { font-size: 13px; color: var(--campus-primary); font-weight: 500; }

/* 消息列表 */
.msg-list { display: flex; flex-direction: column; gap: 10px; }
.msg {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 16px; border-radius: 16px;
}
.msg-icon {
  width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}
.msg-body { flex: 1; min-width: 0; }
.msg-title {
  font-size: 14px; font-weight: 600; color: #1A202C;
  display: block; margin-bottom: 4px;
}
.msg-desc {
  font-size: 13px; color: #6B7685;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.msg-right {
  display: flex; flex-direction: column; align-items: flex-end; gap: 6px;
  flex-shrink: 0;
}
.msg-time { font-size: 11px; color: #9AA3AE; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #EF4444; }

/* 空态引导 */
.empty-guide { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; padding: 80px 20px 40px; }
.empty-guide__icon { font-size: 48px; margin-bottom: 16px; }
.empty-guide__title { font-size: 16px; font-weight: 600; color: var(--campus-neutral-700); }
.empty-guide__desc { font-size: 14px; color: var(--campus-neutral-400); margin-top: 8px; text-align: center; }
.empty-guide__btn { margin-top: 24px; padding: 10px 32px; border-radius: 9999px; background: linear-gradient(135deg, #0ABAB5 0%, #16C7C1 100%); color: #FFF; font-size: 14px; font-weight: 600; }
.cat-lock-hint { font-size: 10px; color: #9AA3AE; margin-top: 2px; text-align: center; }
</style>