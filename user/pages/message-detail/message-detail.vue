<template>
  <view class="page-shell md-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="消息详情">
      <template #right>
        <view class="head-action" @tap="toast('更多操作')">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>
        </view>
      </template>
    </app-header>

    <view class="content">
      <view class="msg-sender">
        <view class="avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        </view>
        <view class="sender-info">
          <text class="sender-name">{{ senderName }}</text>
          <text class="sender-label">校园AI失物招领平台</text>
        </view>
        <text class="msg-time">{{ message.time }}</text>
      </view>

      <view class="msg-card">
        <view class="msg-card__title">{{ message.title }}</view>
        <view class="msg-card__text">
          <text class="msg-p">{{ message.content }}</text>
        </view>
        <view class="msg-image">
          <svg viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </view>
        <text class="msg-image-cap">会员权益说明示意图</text>
      </view>

      <view class="msg-actions">
        <button class="btn btn-mark" :class="{ 'btn-mark--done': isRead }" @tap="onMarkRead">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {{ isRead ? '已读' : '标记已读' }}
        </button>
        <button class="btn btn-primary" @tap="goRenew">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          立即续费
        </button>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, markRead } from '../../api/message'

const message = ref({ title: '', content: '', time: '', type: 'system' })
const senderName = ref('系统通知')
const SENDER = { system: '系统通知', activity: '活动通知', claim: '认领通知', match: '匹配通知' }

onLoad(async (q) => {
  if (q && q.id) {
    const { data } = await getDetail(q.id)
    if (data) {
      message.value = data
      senderName.value = SENDER[data.type] || '系统通知'
    }
  }
})

const isRead = ref(false)
function onMarkRead () {
  if (isRead.value) return
  const mid = (message.value && message.value.id) || ''
  markRead(mid).then(() => {
    isRead.value = true
    uni.showToast({ title: '已标记为已读', icon: 'success' })
  }).catch(() => {
    uni.showToast({ title: '标记失败，请重试', icon: 'none' })
  })
}
function goRenew () {
  uni.navigateTo({ url: '/pages/membership-center/membership-center' })
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.md-root { background: var(--campus-bg, #F2F5F7); }
.head-action { padding: 8px; color: #6B7685; }

.msg-sender { display: flex; align-items: center; gap: 12px; margin: 16px; }
.avatar { width: 48px; height: 48px; border-radius: 50%; background: rgba(59, 130, 246, .1); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.avatar svg { width: 24px; height: 24px; }
.sender-info { flex: 1; }
.sender-name { display: block; font-size: 16px; font-weight: 700; color: var(--campus-text-1, #1A202C); }
.sender-label { display: block; font-size: 12px; color: var(--campus-text-3, #6B7685); margin-top: 2px; }
.msg-time { font-size: 12px; color: #9AA3AE; white-space: nowrap; }

.msg-card { background: #FFF; border: 1px solid var(--hairline, #E4E8EC); border-radius: 16px; padding: 20px; margin: 0 16px 16px; }
.msg-card__title { font-size: 16px; font-weight: 700; color: var(--campus-text-1, #1A202C); margin-bottom: 12px; }
.msg-card__text { font-size: 14px; color: #4A5565; line-height: 1.6; }
.msg-p { display: block; margin-bottom: 10px; }
.msg-p--muted { color: var(--campus-text-3, #6B7685); }
.msg-strong { color: #EF4444; font-weight: 600; }
.msg-image { width: 100%; height: 180px; background: #F0F3F5; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin: 12px 0; border: 1px solid var(--hairline, #E4E8EC); }
.msg-image svg { width: 40px; height: 40px; color: #CDD3D9; }
.msg-image-cap { display: block; font-size: 12px; color: #9AA3AE; text-align: center; }

.msg-actions { display: flex; gap: 12px; padding: 0 16px; }
.btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 14px 16px; border-radius: 12px; font-size: 14px; font-weight: 600; border: none; min-height: 48px; }
.btn svg { width: 18px; height: 18px; }
.btn-primary { background: var(--campus-primary); color: #FFF; }
.btn-mark { background: #F0F3F5; color: var(--campus-text-3, #6B7685); }
.btn-mark::after { border: none; }
.bottom-space { height: 16px; }
</style>
