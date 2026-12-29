<template>
  <view class="page-shell mp-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="选择套餐" />

    <view class="content">
      <view class="plan-row">
        <view
          v-for="(p, i) in plans"
          :key="i"
          class="plan-card"
          :class="{ 'plan-card--active': selected === i }"
          @tap="selected = i"
        >
          <view v-if="p.badge" class="plan-card__flag">{{ p.badge }}</view>
          <view class="plan-card__name" :class="{ 'plan-card__name--active': selected === i }">{{ p.name }}</view>
          <view class="plan-card__price">
            <text class="plan-card__cur">¥</text>
            <text class="plan-card__amount" :class="{ 'plan-card__amount--active': selected === i }">{{ p.price }}</text>
          </view>
          <view class="plan-card__unit">{{ p.period }}</view>
          <view v-if="p.save" class="plan-card__save">{{ p.save }}</view>
        </view>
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
    </view>

    <view class="action-bar safe-bottom">
      <view class="action-bar__price">
        <text class="action-bar__label">应付金额</text>
        <view class="action-bar__amount">
          <text class="action-bar__cur">¥</text>
          <text class="action-bar__num">{{ plans[selected]?.price || '--' }}</text>
        </view>
      </view>
      <button class="btn-gradient action-bar__cta" @tap="pay">立即支付</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getPlans } from '../../api/payment'

const plans = ref([])
const selected = ref(0)

onLoad(async () => {
  const { data } = await getPlans()
  plans.value = (data || []).map(p => ({
    ...p,
    save: p.originalPrice ? '省 ' + Math.round((1 - p.price / p.originalPrice) * 100) + '%' : ''
  }))
  const hi = plans.value.findIndex(p => p.highlight)
  if (hi >= 0) selected.value = hi
})

function pay () {
  const p = plans.value[selected.value]
  if (!p) return
  uni.navigateTo({ url: `/pages/membership-payment/membership-payment?planId=${p.id}` })
}
</script>

<style scoped>
.mp-root { background: var(--campus-bg, #F2F5F7); }

.plan-row { display: flex; gap: 10px; padding: 20px 16px; }
.plan-card {
  position: relative;
  flex: 1;
  background: #FFF;
  border-radius: 14px;
  padding: 18px 12px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
  border: 2px solid var(--hairline, #E4E8EC);
  transition: all .2s;
}
.plan-card--active {
  border-color: var(--campus-primary);
  box-shadow: 0 4px 16px rgba(10, 186, 181, .2);
}
.plan-card__flag {
  position: absolute;
  top: -10px; left: 50%; transform: translateX(-50%);
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1);
  color: #FFF; font-size: 11px; font-weight: 600;
  padding: 2px 12px; border-radius: 10px;
}
.plan-card__name { font-size: 14px; font-weight: 600; color: var(--campus-text-1, #1A202C); margin-bottom: 8px; }
.plan-card__name--active { color: var(--campus-primary); }
.plan-card__price { margin-bottom: 2px; }
.plan-card__cur { font-size: 12px; color: var(--campus-text-3, #6B7685); }
.plan-card__amount { font-size: 28px; font-weight: 800; color: var(--campus-text-1, #1A202C); }
.plan-card__amount--active { color: var(--campus-primary); }
.plan-card__unit { font-size: 12px; color: var(--campus-text-3, #6B7685); }
.plan-card__save {
  margin-top: 8px; display: inline-block;
  font-size: 11px; color: #EF4444;
  background: rgba(239, 68, 68, .06);
  padding: 3px 8px; border-radius: 6px;
}

.section-title { margin: 8px 16px 12px; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.pay-method { margin: 0 16px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; }
.pay-method__icon {
  width: 36px; height: 36px; border-radius: 8px;
  background: #22C55E;
  display: flex; align-items: center; justify-content: center;
}
.pay-method__name { flex: 1; font-size: 15px; color: var(--campus-text-1, #1A202C); }
.pay-method__check {
  width: 20px; height: 20px; border-radius: 50%;
  background: var(--campus-primary);
  display: flex; align-items: center; justify-content: center;
}
</style>
