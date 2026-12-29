<template>
  <view class="page-shell pm-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="积分商城" />

    <view class="content">
      <view class="balance-card">
        <view class="balance-card__glow"></view>
        <view class="balance-card__label">当前积分</view>
        <view class="balance-card__num">{{ balance }}</view>
        <view class="balance-card__hint">积分可通过签到、登记、归还等行为获取</view>
      </view>

      <view class="section-title">兑换好礼</view>
      <view class="goods-grid">
        <view
          v-for="(g, i) in goods"
          :key="i"
          class="goods-card"
          @tap="onGoods(g)"
        >
          <view class="goods-card__img" :style="{ background: g.bg }">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" :stroke="g.color" stroke-width="1.5"><path :d="g.icon" /></svg>
          </view>
          <view class="goods-card__body">
            <view class="goods-card__name">{{ g.name }}</view>
            <view class="goods-card__foot">
              <text class="goods-card__cost">{{ g.cost }}积分</text>
              <text v-if="balance >= g.cost" class="goods-card__btn">兑换</text>
              <text v-else class="goods-card__btn goods-card__btn--off">积分不足</text>
            </view>
          </view>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getGoods, getBalance } from '../../api/points'

const balance = ref(0)
const goods = ref([])

const GOODS_STYLE = {
  g_1: { color: '#0ABAB5', bg: 'linear-gradient(135deg,rgba(10,186,181,.12),rgba(10,186,181,.05))', icon: 'M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z' },
  g_2: { color: '#3B82F6', bg: 'linear-gradient(135deg,rgba(59,130,246,.12),rgba(59,130,246,.05))', icon: 'M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z' },
  g_3: { color: '#F59E0B', bg: 'linear-gradient(135deg,rgba(245,158,11,.12),rgba(245,158,11,.05))', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  g_4: { color: '#22C55E', bg: 'linear-gradient(135deg,rgba(34,197,94,.12),rgba(34,197,94,.05))', icon: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
  g_5: { color: '#EF4444', bg: 'linear-gradient(135deg,rgba(239,68,68,.12),rgba(239,68,68,.05))', icon: 'M9 12l2 2 4-4' },
  g_6: { color: '#A855F7', bg: 'linear-gradient(135deg,rgba(168,85,247,.12),rgba(168,85,247,.05))', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' }
}

onLoad(async () => {
  if (!requireLogin()) return
  const b = await getBalance()
  balance.value = (b.data && b.data.balance) || 0
  const g = await getGoods()
  goods.value = (g.data || []).map(it => {
    const st = GOODS_STYLE[it.id] || GOODS_STYLE.g_1
    return { ...it, color: st.color, bg: st.bg, icon: st.icon }
  })
})

function onGoods (g) {
  if (!g.id) {
    uni.showToast({ title: '商品信息不完整', icon: 'none' })
    return
  }
  if (balance.value < g.cost) {
    uni.showToast({ title: '积分不足，再攒攒吧', icon: 'none' })
    return
  }
  uni.navigateTo({ url: `/pages/points-exchange/points-exchange?id=${g.id}` })
}
</script>

<style scoped>
.pm-root { background: var(--campus-bg, #F2F5F7); }

.balance-card {
  position: relative;
  overflow: hidden;
  margin: 16px;
  padding: 20px;
  border-radius: var(--radius-xl, 20px);
  background: linear-gradient(135deg, #F59E0B, #D97706);
  color: #FFF;
  box-shadow: 0 12px 32px rgba(245, 158, 11, .28);
}
.balance-card__glow {
  position: absolute; top: -20px; right: -10px;
  width: 90px; height: 90px; border-radius: 50%;
  background: rgba(255, 255, 255, .12);
}
.balance-card__label { font-size: 13px; opacity: .9; }
.balance-card__num { font-size: 36px; font-weight: 800; margin: 4px 0; }
.balance-card__hint { font-size: 12px; opacity: .75; }

.section-title { margin: 16px 16px 12px; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.goods-grid { display: flex; flex-wrap: wrap; gap: 10px; padding: 0 16px; }
.goods-card {
  width: calc(50% - 5px);
  background: #FFF; border-radius: 12px; overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
}
.goods-card__img {
  height: 100px;
  display: flex; align-items: center; justify-content: center;
}
.goods-card__body { padding: 10px 12px; }
.goods-card__name { font-size: 13px; font-weight: 600; color: var(--campus-text-1, #1A202C); margin-bottom: 8px; }
.goods-card__foot { display: flex; align-items: center; justify-content: space-between; }
.goods-card__cost { font-size: 14px; font-weight: 800; color: #F59E0B; }
.goods-card__btn { font-size: 12px; color: #FFF; background: var(--campus-primary); padding: 3px 10px; border-radius: 6px; }
.goods-card__btn--off { color: var(--campus-text-3, #9AA3AE); background: #F0F3F5; }

.bottom-space { height: 24px; }
</style>
