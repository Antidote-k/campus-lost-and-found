<template>
  <view class="page-shell pt-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="支付超时" />

    <view class="content">
      <view class="pt-card glass-card">
        <view class="pt-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </view>

        <text class="pt-title">支付超时</text>
        <text class="pt-desc">支付时间已超过限定时长，订单未完成支付。你可以重新发起支付或取消该订单。</text>

        <view class="pt-order">
          <view class="pt-order-row">
            <text class="pt-label">订单类型</text>
            <text class="pt-value">月度会员</text>
          </view>
          <view class="hairline pt-divider"></view>
          <view class="pt-order-row">
            <text class="pt-label">订单金额</text>
            <text class="pt-value pt-value--red">¥9.90</text>
          </view>
          <view class="hairline pt-divider"></view>
          <view class="pt-order-row">
            <text class="pt-label">订单编号</text>
            <text class="pt-value mono">2026072612345678</text>
          </view>
        </view>

        <button class="btn-gradient pt-btn" @tap="retryPay">重新支付</button>
        <view class="pt-link" @tap="goHome">返回首页</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const planId = ref('')

function goHome () {
  uni.switchTab({ url: '/pages/home/home' })
}
function retryPay () {
  const url = '/pages/membership-payment/membership-payment' + (planId.value ? '?planId=' + planId.value : '')
  uni.redirectTo({ url })
}

onLoad((q) => {
  planId.value = q?.planId || ''
})
</script>

<style scoped>
.pt-root {
  min-height: 100vh;
  background: var(--grad-fresh);
}
.content {
  position: relative;
  z-index: 1;
  padding: 24px 16px 40px;
}
.pt-card {
  background: var(--campus-card);
  border-radius: var(--campus-radius-large);
  padding: 32px 24px 24px;
  text-align: center;
}
.pt-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--campus-primary-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.pt-icon svg { width: 28px; height: 28px; color: var(--campus-primary); }
.pt-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 8px; }
.pt-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; margin-bottom: 24px; }
.pt-order {
  background: var(--campus-neutral-100);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 24px;
  text-align: left;
}
.pt-order-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 14px; }
.pt-label { color: var(--campus-muted-foreground); }
.pt-value { color: var(--campus-foreground); font-weight: 500; }
.pt-value--red { color: #FF4D4F; }
.pt-divider { margin: 8px 0; }
.pt-btn {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 10px;
}
.pt-btn::after { border: none; }
.pt-link {
  font-size: 14px;
  color: var(--campus-muted-foreground);
  text-align: center;
  padding: 8px;
}
</style>
