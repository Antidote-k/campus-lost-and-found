<template>
  <view class="page-shell pe-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="积分兑换" />

    <view class="content">
      <view class="product-card">
        <view class="product-card__img" :style="{ background: product.bg }">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" :stroke="product.color" stroke-width="1.2"><path :d="product.icon" /></svg>
        </view>
        <view class="product-card__info">
          <view class="product-card__name">{{ product.name }}</view>
          <view class="product-card__desc">{{ product.desc }}</view>

          <view class="cost-box">
            <view class="cost-row">
              <text class="cost-row__k">兑换消耗</text>
              <text class="cost-row__v cost-row__v--gold">{{ product.cost }} 积分</text>
            </view>
            <view class="cost-row">
              <text class="cost-row__k">兑换后余额</text>
              <view class="cost-row__balance">
                <text class="cost-row__old">{{ balance }}</text>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7685" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                <text class="cost-row__new">{{ Math.max(0, balance - product.cost) }}</text>
              </view>
            </view>
          </view>

          <view class="feature-list">
            <view class="feature-row" v-for="(f, i) in product.features" :key="i">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
              <text class="feature-row__text">{{ f }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>

    <view class="action-bar safe-bottom">
      <view class="action-bar__cost">
        <text class="action-bar__cost-label">需消耗 </text>
        <text class="action-bar__cost-num">{{ product.cost }}</text>
        <text class="action-bar__cost-label"> 积分</text>
      </view>
      <button class="btn-gradient action-bar__cta" @tap="exchangeNow">确认兑换</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getGoods, getBalance, exchange } from '../../api/points'

const balance = ref(0)
const product = ref({ name: '', desc: '', cost: 0, color: '#0ABAB5', bg: '', icon: '', features: [] })

const GOODS_STYLE = {
  g_1: { color: '#0ABAB5', bg: 'linear-gradient(135deg,rgba(10,186,181,.12),rgba(10,186,181,.05))', icon: 'M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z' },
  g_2: { color: '#3B82F6', bg: 'linear-gradient(135deg,rgba(59,130,246,.12),rgba(59,130,246,.05))', icon: 'M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z' },
  g_3: { color: '#F59E0B', bg: 'linear-gradient(135deg,rgba(245,158,11,.12),rgba(245,158,11,.05))', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  g_4: { color: '#22C55E', bg: 'linear-gradient(135deg,rgba(34,197,94,.12),rgba(34,197,94,.05))', icon: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
  g_5: { color: '#EF4444', bg: 'linear-gradient(135deg,rgba(239,68,68,.12),rgba(239,68,68,.05))', icon: 'M9 12l2 2 4-4' },
  g_6: { color: '#A855F7', bg: 'linear-gradient(135deg,rgba(168,85,247,.12),rgba(168,85,247,.05))', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' }
}
const GOODS_FEATURES = {
  g_1: ['AI 智能监控无限物品', '自动匹配捡到物品', '查看匹配详细信息'],
  g_2: ['AI 智能监控无限物品', '优先匹配通知', '专属会员标识'],
  g_3: ['签到积分 x2', '登记物品积分 x2', '归还物品积分 x2'],
  g_4: ['丢失物品置顶', '更高曝光权重', '优先推荐给捡到者'],
  g_5: ['一键加速匹配', '优先推送相似物品', '提升找回概率'],
  g_6: ['专属限定勋章', '个人主页展示', '身份象征']
}

async function load (id) {
  const b = await getBalance()
  balance.value = (b.data && b.data.balance) || 0
  const g = await getGoods()
  const list = g.data || []
  const it = list.find(x => x.id === id) || list[0] || {}
  const st = GOODS_STYLE[it.id] || GOODS_STYLE.g_1
  product.value = { ...it, color: st.color, bg: st.bg, icon: st.icon, features: GOODS_FEATURES[it.id] || [] }
}

async function exchangeNow () {
  if (balance.value < product.value.cost) {
    uni.showToast({ title: '积分不足', icon: 'none' })
    return
  }
  uni.showModal({
    title: '确认兑换',
    content: `将消耗 ${product.value.cost} 积分兑换「${product.value.name}」？`,
    confirmColor: '#0ABAB5',
    success: async (r) => {
      if (r.confirm) {
        try {
          const res = await exchange(product.value.id)
          if (!res || res.code !== 0) {
            uni.showToast({ title: (res && res.message) || '兑换失败', icon: 'none' })
            return
          }
          balance.value = (res.data && res.data.balance) || 0
          uni.showToast({ title: '兑换成功', icon: 'success' })
          setTimeout(() => uni.navigateBack(), 900)
        } catch (e) {
          console.warn('[points-exchange] exchange failed:', e)
          uni.showToast({ title: '兑换失败，请重试', icon: 'none' })
        }
      }
    }
  })
}

onLoad((options) => {
  if (!requireLogin()) return
  if (options && options.id) load(options.id)
})
</script>

<style scoped>
.pe-root { background: var(--campus-bg, #F2F5F7); }

.product-card {
  margin: 20px 16px;
  background: #FFF; border-radius: 14px; overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
}
.product-card__img {
  height: 180px;
  display: flex; align-items: center; justify-content: center;
}
.product-card__info { padding: 20px; }
.product-card__name { font-size: 18px; font-weight: 800; color: var(--campus-text-1, #1A202C); margin-bottom: 6px; }
.product-card__desc { font-size: 13px; color: var(--campus-text-3, #6B7685); line-height: 1.6; margin-bottom: 16px; }

.cost-box { background: #F7F9FA; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
.cost-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--hairline, #E4E8EC); }
.cost-row:last-child { border-bottom: none; }
.cost-row__k { color: var(--campus-text-3, #6B7685); font-size: 14px; }
.cost-row__v--gold { font-weight: 700; color: #F59E0B; }
.cost-row__balance { display: flex; align-items: center; gap: 6px; }
.cost-row__old { text-decoration: line-through; color: var(--campus-text-3, #9AA3AE); }
.cost-row__new { font-weight: 700; color: var(--campus-primary); }

.feature-list { margin-bottom: 8px; }
.feature-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.feature-row__text { font-size: 13px; color: var(--campus-text-2, #4A5565); }

.bottom-space { height: 12px; }
</style>
