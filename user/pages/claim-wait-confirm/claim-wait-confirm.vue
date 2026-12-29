<template>
  <view class="page-shell cwc-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="等待确认" />

    <view class="content">
      <!-- Loop Banner -->
      <view class="loop-banner">
        <view class="loop-tag">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <text class="loop-tag-text">公共池认领</text>
        </view>
        <text class="loop-desc">失主身份已验证，等待拾取人确认交接</text>
      </view>

      <!-- Waiting Hero -->
      <view class="waiting-hero">
        <view class="spinner-ring">
          <view class="spinner-circle-outer"></view>
          <view class="spinner-circle-inner"></view>
          <view class="spinner-avatar">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#3B82F6" stroke-width="1.8"><circle cx="14" cy="11" r="5"/><path d="M4 26c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </view>
        </view>
        <text class="waiting-text">等待拾取人确认中</text>
        <text class="waiting-subtext">请耐心等待，系统将实时推送状态</text>
      </view>

      <!-- Item Info -->
      <view class="status-card soft-card">
        <view class="card-header">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          <text>物品信息</text>
        </view>
        <view class="info-row" v-for="(r, i) in infoRows" :key="i">
          <text class="info-row-label">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            {{ r.label }}
          </text>
          <text class="info-row-value">{{ r.value }}</text>
        </view>
      </view>

      <!-- Countdown -->
      <view class="countdown-card">
        <view class="countdown-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </view>
        <view>
          <text class="countdown-text">48小时内拾取人将确认</text>
          <text class="countdown-desc">超时未确认将自动转交招领中心处理</text>
        </view>
      </view>

      <!-- Status Badge -->
      <view class="status-badge-row">
        <view class="status-badge">
          <view class="status-dot"></view>
          <text class="status-badge-text">等待中</text>
        </view>
      </view>

      <view class="divider"></view>

      <!-- Hint -->
      <view class="bottom-hint">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
        <text>拾取人确认后您将收到通知</text>
      </view>
    </view>

    <!-- Actions -->
    <view class="action-bar safe-bottom">
      <button class="btn-primary" @tap="onConfirm">确认交接</button>
      <button class="btn-primary btn-waiting" disabled>等待拾取人确认中…</button>
      <button class="btn-ghost" @tap="onContact">联系招领中心</button>
      <button class="btn-ghost" @tap="onCancel">取消认领</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/publicPool'
import { claimItem, consumeClaim } from '../../api/claim'
import { userStore } from '../../store/user'

const infoRows = ref([])
const item = ref({})
const id = ref('')

onLoad((q) => {
  id.value = (q && q.id) || (q && q.name) || ''
  if (!id.value) return
  getDetail(id.value).then((res) => {
    const d = (res && res.data) || {}
    item.value = d
    infoRows.value = [
      { label: '物品名称', value: d.name || '未知' },
      { label: '拾取地点', value: d.place || '未知' },
      { label: '拾取时间', value: d.foundDate || d.time || '未知' }
    ]
  })
})

const onContact = () => {
  uni.showModal({
    title: '联系招领中心',
    content: '是否拨打招领中心服务电话 0571-8888-6666？',
    confirmText: '拨打',
    success: (res) => {
      if (res.confirm) {
        uni.makePhoneCall({ phoneNumber: '057188886666', fail: () => uni.showToast({ title: '拨号失败', icon: 'none' }) })
      }
    }
  })
}

const onCancel = () => {
  uni.showModal({
    title: '取消认领',
    content: '取消后本次认领流程将关闭，确定要取消吗？',
    confirmText: '取消认领',
    confirmColor: '#EF4444',
    success: (res) => {
      if (res.confirm) {
        uni.navigateBack({ delta: 1 })
      }
    }
  })
}

// 注：等待期间主按钮已禁用；拾取人确认后系统将推送通知，届时进入 item-claimed 完成交接。
// 保留 onConfirm 供未来真实后端的消息驱动调用。
const onConfirm = async () => {
  if (userStore.claimRemaining() <= 0) {
    uni.showToast({ title: '今日认领已达上限', icon: 'none' })
    return
  }
  uni.showLoading({ title: '交接中' })
  try {
    const res = await claimItem(id.value)
    if (!res || res.code !== 0 || !res.data) {
      uni.hideLoading()
      uni.showToast({ title: (res && res.message) || '认领失败，请重试', icon: 'none' })
      return
    }
    consumeClaim()
    uni.hideLoading()
    const hid = res.data.handoverId || ''
    uni.redirectTo({ url: '/pages/item-claimed/item-claimed?id=' + id.value + (hid ? '&handoverId=' + hid : '') })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '操作失败，请重试', icon: 'none' })
  }
}
</script>

<style scoped>
.cwc-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px calc(130px + env(safe-area-inset-bottom)); }

/* Loop Banner */
.loop-banner { background: linear-gradient(135deg,#3B82F6,#2563EB); border-radius: 16px; padding: 14px 18px; margin: 4px 0 8px; }
.loop-tag { display: inline-flex; align-items: center; gap: 5px; background: rgba(255,255,255,.2); border-radius: 8px; padding: 4px 10px; margin-bottom: 8px; }
.loop-tag-text { font-size: 12px; font-weight: 600; color: #FFF; }
.loop-desc { display: block; font-size: 13px; color: rgba(255,255,255,.92); line-height: 1.5; }

/* Waiting Hero */
.waiting-hero { display: flex; flex-direction: column; align-items: center; padding: 30px 0 28px; }
.spinner-ring { width: 120px; height: 120px; position: relative; margin-bottom: 22px; }
.spinner-circle-outer { width: 120px; height: 120px; border-radius: 50%; border: 3px solid #E4E8EC; border-top-color: var(--campus-primary); animation: spin 1.4s linear infinite; position: absolute; top: 0; left: 0; }
.spinner-circle-inner { width: 100px; height: 100px; border-radius: 50%; border: 2.5px solid #E4E8EC; border-bottom-color: #3B82F6; animation: spin 1.8s linear infinite reverse; position: absolute; top: 10px; left: 10px; }
.spinner-avatar { width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg,#E0F2FE,#BAE6FD); position: absolute; top: 34px; left: 34px; display: flex; align-items: center; justify-content: center; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.waiting-text { font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 4px; }
.waiting-subtext { font-size: 13px; color: #9AA3AE; }

/* Status Card */
.status-card { padding: 18px; margin-bottom: 16px; }
.card-header { font-size: 14px; font-weight: 600; color: #2D3748; margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
.info-row { display: flex; align-items: center; justify-content: space-between; padding: 11px 0; border-bottom: 1px solid #F0F3F5; }
.info-row:last-child { border-bottom: none; }
.info-row-label { font-size: 13px; color: #9AA3AE; display: flex; align-items: center; gap: 6px; }
.info-row-value { font-size: 14px; font-weight: 600; color: #2D3748; }

/* Countdown */
.countdown-card { display: flex; align-items: center; gap: 14px; padding: 16px 18px; background: rgba(10,186,181,.06); border: 1px solid rgba(10,186,181,.15); border-radius: 16px; margin-bottom: 16px; }
.countdown-icon { width: 44px; height: 44px; border-radius: 12px; background: rgba(10,186,181,.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.countdown-text { display: block; font-size: 14px; font-weight: 600; color: var(--campus-primary); line-height: 1.45; }
.countdown-desc { display: block; font-size: 12px; color: #9AA3AE; margin-top: 3px; }

/* Status Badge */
.status-badge-row { padding-top: 4px; margin-bottom: 16px; }
.status-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(59,130,246,.08); border: 1px solid rgba(59,130,246,.15); border-radius: 20px; padding: 6px 14px; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; background: #3B82F6; animation: pulse-dot 1.6s ease-in-out infinite; }
@keyframes pulse-dot { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .5; transform: scale(.8); } }
.status-badge-text { font-size: 13px; font-weight: 600; color: #3B82F6; }

.divider { height: 1px; background: #E4E8EC; margin-bottom: 16px; }

.bottom-hint { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #9AA3AE; text-align: center; justify-content: center; }
.bottom-hint svg { width: 16px; height: 16px; flex-shrink: 0; }

/* Action bar */
.action-bar { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-top: 1px solid var(--glass-border); z-index: 50; }
.btn-primary { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 15px; border-radius: 14px; font-size: 16px; font-weight: 600; }
.btn-waiting { background: var(--campus-neutral-200, #E4E8EC); color: var(--campus-muted-foreground, #6B7685); opacity: 0.9; }
.btn-ghost { width: 100%; padding: 14px; margin-top: 10px; background: none; color: #9AA3AE; border: none; border-radius: 14px; font-size: 15px; font-weight: 500; }
</style>
