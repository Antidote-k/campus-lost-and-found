<template>
  <view class="page-shell pf-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="支付结果" />

    <view class="content">
      <view class="pf-area">
        <view class="pf-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </view>
        <text class="pf-title">支付失败</text>
      </view>

      <view class="pf-reason glass-card">
        <view class="pf-reason-row">
          <view class="pf-reason-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </view>
          <text class="pf-reason-text">支付超时，订单已自动取消</text>
        </view>
        <view class="pf-order">
          <view class="pf-order-row">
            <text class="pf-label">支付金额</text>
            <text class="pf-value pf-value--red">¥39.90</text>
          </view>
          <view class="hairline pf-divider"></view>
          <view class="pf-order-row">
            <text class="pf-label">订单编号</text>
            <text class="pf-value mono">ML20260726001</text>
          </view>
        </view>
      </view>

      <view class="pf-suggest">
        <text class="pf-suggest-title">建议排查</text>
        <view class="pf-suggest-item" v-for="(s, i) in suggestions" :key="i">
          <text class="pf-suggest-dot"></text>
          <text>{{ s }}</text>
        </view>
      </view>

      <view class="pf-bottom">
        <button class="pf-btn pf-btn--ghost" @tap="changePlan">更换套餐</button>
        <button class="btn-gradient pf-btn" @tap="retryPay">重新支付</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const suggestions = ref([
  '检查网络连接后重试',
  '确认支付方式余额充足',
  '联系客服获取帮助'
])

const planId = ref('')

function changePlan () {
  uni.redirectTo({ url: '/pages/membership-plan/membership-plan' })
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
.pf-root {
  min-height: 100vh;
  background: var(--grad-fresh);
}
.content {
  position: relative;
  z-index: 1;
  padding: 0 16px 40px;
}
.pf-area { text-align: center; padding: 32px 0 24px; }
.pf-icon {
  width: 72px; height: 72px; border-radius: 50%;
  background: linear-gradient(135deg, #FF4D4F 0%, #E53E3E 100%);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 6px 24px rgba(229, 62, 62, .25);
}
.pf-icon svg { width: 36px; height: 36px; color: #FFF; }
.pf-title { font-size: 22px; font-weight: 700; color: var(--campus-foreground); }

.pf-reason { margin-bottom: 16px; padding: 20px; }
.pf-reason-row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.pf-reason-icon { width: 40px; height: 40px; border-radius: 10px; background: #FFF5F5; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.pf-reason-icon svg { width: 20px; height: 20px; color: #E53E3E; }
.pf-reason-text { font-size: 15px; font-weight: 500; color: var(--campus-foreground); line-height: 1.5; }
.pf-order { background: var(--campus-neutral-100); border-radius: 12px; padding: 16px; }
.pf-order-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
.pf-label { color: var(--campus-muted-foreground); }
.pf-value { color: var(--campus-foreground); font-weight: 500; }
.pf-value--red { color: #E53E3E; font-weight: 600; font-size: 18px; }
.pf-divider { margin: 4px 0; }

.pf-suggest { margin: 0 4px 24px; }
.pf-suggest-title { font-size: 14px; font-weight: 600; color: var(--campus-muted-foreground); margin-bottom: 12px; display: block; }
.pf-suggest-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: var(--campus-card); border-radius: 12px; margin-bottom: 8px; box-shadow: var(--campus-shadow-xs); }
.pf-suggest-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--campus-primary); flex-shrink: 0; }
.pf-suggest-item text { font-size: 13px; color: #4A5568; line-height: 1.5; }

.pf-bottom { display: flex; gap: 12px; }
.pf-btn {
  flex: 1;
  padding: 15px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}
.pf-btn::after { border: none; }
.pf-btn--ghost {
  background: var(--campus-card);
  border: 2px solid var(--campus-border);
  color: #4A5568;
}
</style>
