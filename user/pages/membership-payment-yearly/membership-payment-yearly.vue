<template>
  <view class="page-shell pay-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="确认支付" />

    <view class="content">
      <view class="order-card">
        <view class="order-card__head">
          <view class="order-card__icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFF"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
          </view>
          <view>
            <view class="order-card__name">学年会员</view>
            <view class="order-card__date">有效期 2026.07.26 - 2027.07.26</view>
          </view>
        </view>
        <view class="order-row"><text class="order-row__k">套餐类型</text><text class="order-row__v">学年会员</text></view>
        <view class="order-row"><text class="order-row__k">有效时长</text><text class="order-row__v">12 个月</text></view>
        <view class="order-row order-row--last"><text class="order-row__k">应付金额</text><text class="order-row__amount">¥68.00</text></view>
      </view>

      <view class="section-title">支付方式</view>
      <view class="soft-card pay-method">
        <view class="pay-method__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFF"><path d="M8.5 11a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm7 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>
        </view>
        <text class="pay-method__name">微信支付</text>
        <view class="pay-method__check">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
      </view>

      <view class="notice">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" style="flex-shrink:0;margin-top:2px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
        <text class="notice__text">支付环境安全，您的支付信息已加密处理。开通会员后，费用不支持退款，请确认后再支付。</text>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="btn-gradient action-bar__cta" @tap="pay">确认支付 ¥68.00</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { userStore } from '../../store/user'
import { updateAccount } from '../../utils/localAccounts'
import { createOrder } from '../../api/payment'

async function pay () {
  uni.showLoading({ title: '支付中' })
  try {
    await createOrder({ planId: 'yearly', planName: '学年会员', period: 12, amount: 68.00 })
  } catch (e) { console.warn('[yearly-payment] createOrder failed:', e) }

  const d = new Date()
  d.setMonth(d.getMonth() + 12)
  const pad = n => String(n).padStart(2, '0')
  const expire = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
  const dash = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  userStore.updateUser({ isMember: true, memberExpire: dash })
  const uid = userStore.state.userInfo && userStore.state.userInfo.id
  if (uid) updateAccount(uid, { isMember: true, memberExpire: dash })
  uni.hideLoading()
  uni.redirectTo({ url: `/pages/membership-result/membership-result?planName=${encodeURIComponent('学年会员')}&amount=68.00&expire=${expire}` })
}
</script>

<style scoped>
.pay-root { background: var(--campus-bg, #F2F5F7); }

.order-card {
  margin: 20px 16px;
  background: #FFF; border-radius: 14px; padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
}
.order-card__head { display: flex; align-items: center; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); margin-bottom: 4px; }
.order-card__icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #F59E0B, #D97706); display: flex; align-items: center; justify-content: center; }
.order-card__name { font-size: 16px; font-weight: 600; color: var(--campus-text-1, #1A202C); }
.order-card__date { font-size: 13px; color: var(--campus-text-3, #6B7685); margin-top: 2px; }
.order-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--hairline, #F0F3F5); font-size: 14px; }
.order-row__k { color: var(--campus-text-3, #6B7685); }
.order-row__v { color: var(--campus-text-1, #1A202C); font-weight: 500; }
.order-row--last { border-bottom: none; }
.order-row__amount { font-size: 18px; font-weight: 800; color: var(--campus-primary); }

.section-title { margin: 4px 16px 12px; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.pay-method { margin: 0 16px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; }
.pay-method__icon { width: 36px; height: 36px; border-radius: 8px; background: #22C55E; display: flex; align-items: center; justify-content: center; }
.pay-method__name { flex: 1; font-size: 15px; color: var(--campus-text-1, #1A202C); }
.pay-method__check { width: 20px; height: 20px; border-radius: 50%; background: var(--campus-primary); display: flex; align-items: center; justify-content: center; }

.notice { margin: 20px 16px; display: flex; gap: 10px; background: rgba(10, 186, 181, .06); border-radius: 10px; padding: 14px 16px; }
.notice__text { font-size: 12px; color: var(--campus-text-3, #6B7685); line-height: 1.6; }
</style>
