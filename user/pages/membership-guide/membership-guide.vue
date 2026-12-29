<template>
  <view class="page-shell mg-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="会员介绍" :show-back="true" />

    <view class="content" style="padding-bottom: 140px;">
      <!-- 插画 -->
      <view class="hero">
        <view class="hero__ring">
          <view class="hero__core">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="10" r="2" fill="#FFF"/><circle cx="15" cy="10" r="2" fill="#FFF"/><path d="M8 14c0 0 1.5 2 4 2s4-2 4-2"/></svg>
          </view>
        </view>
        <view class="hero__float hero__float--gold">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
        </view>
        <view class="hero__float hero__float--blue">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
      </view>

      <view class="hero__title">让 AI 替你找东西</view>
      <view class="hero__desc">开通会员后，AI 将全天候帮你监控匹配，自动发现与你丢失物品高度相似的捡到物品。</view>

      <!-- 权益列表 -->
      <view class="benefit-list" data-guide="mg-benefits">
        <view class="benefit-item" v-for="(b, i) in benefits" :key="i">
          <view class="benefit-item__icon" :style="{ background: b.bg }">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" :stroke="b.color" stroke-width="2" stroke-linecap="round"><path :d="b.icon" /></svg>
          </view>
          <view class="benefit-item__text">
            <view class="benefit-item__name">{{ b.name }}</view>
            <view class="benefit-item__sub">{{ b.sub }}</view>
          </view>
        </view>
      </view>

      <!-- 价格 -->
      <view class="price-line">
        <text class="price-line__hint">低至</text>
        <text class="price-line__num"> 1.87</text>
        <text class="price-line__hint"> 元/月</text>
      </view>
    </view>

    <!-- 底部操作 -->
    <GuideTips :steps="guideSteps" storage-key="guide_shown_membership" />
    <view class="action-bar safe-bottom">
      <button class="btn-gradient action-bar__cta" data-guide="mg-cta" @tap="goPlan">开通会员</button>
      <view class="action-bar__skip" @tap="goBack">暂不需要</view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import GuideTips from '../../components/guide-tips.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { resolveGateBack } from '../../utils/memberGate'

const benefits = ref([
  { name: 'AI 智能监控', sub: '24 小时自动匹配，无需手动搜索', color: '#0ABAB5', bg: 'rgba(10,186,181,.1)', icon: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />' },
  { name: '高精度匹配', sub: '95% 以上匹配准确率，快速找回', color: '#22C55E', bg: 'rgba(34,197,94,.1)', icon: 'M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />' },
  { name: '积分翻倍', sub: '每日积分双倍领取，加速兑换', color: '#F59E0B', bg: 'rgba(245,158,11,.1)', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  { name: '专属客服', sub: '优先处理，1 对 1 问题解决', color: '#3B82F6', bg: 'rgba(59,130,246,.1)', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }
])

const parent = ref('/pages/home/home')
const mode = ref('push')
onLoad((q) => {
  if (q && q.parent) {
    try { parent.value = decodeURIComponent(q.parent) } catch (e) { console.warn('[membership-guide] op failed:', e) }
  }
  if (q && q.mode) mode.value = q.mode
})

function goPlan () {
  uni.navigateTo({ url: '/pages/membership-plan/membership-plan' })
}

// 新手指引步骤
const guideSteps = [
{ target: 'mg-benefits', title: '会员权益', content: '开通后AI全天候帮你找东西' },
{ target: 'mg-cta', title: '开通会员', content: '低至每月几元，找回更快' }
]
function goBack () {
  resolveGateBack(parent.value, mode.value)
}
</script>

<style scoped>
.mg-root { background: #FFF; }

.hero { text-align: center; padding: 40px 24px 20px; position: relative; }
.hero__ring {
  width: 120px; height: 120px; border-radius: 50%;
  margin: 0 auto;
  background: linear-gradient(135deg, rgba(10, 186, 181, .12), rgba(10, 186, 181, .05));
  display: flex; align-items: center; justify-content: center;
}
.hero__core {
  width: 80px; height: 80px; border-radius: 50%;
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8px 24px rgba(10, 186, 181, .3);
}
.hero__float {
  position: absolute;
  width: 24px; height: 24px; border-radius: 6px;
  display: flex; align-items: center; justify-content: center;
}
.hero__float--gold { top: 40px; right: calc(50% - 90px); background: rgba(245, 158, 11, .15); }
.hero__float--blue { bottom: 24px; left: calc(50% - 90px); background: rgba(59, 130, 246, .12); }

.hero__title { font-size: 22px; font-weight: 800; text-align: center; color: var(--campus-text-1, #1A202C); }
.hero__desc {
  font-size: 14px; color: var(--campus-text-3, #6B7685);
  line-height: 1.6; max-width: 300px; margin: 10px auto 0; text-align: center;
}

.benefit-list { padding: 24px 20px; display: flex; flex-direction: column; gap: 14px; }
.benefit-item {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 16px; background: #F7F9FA; border-radius: 12px;
}
.benefit-item__icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.benefit-item__name { font-size: 14px; font-weight: 700; color: var(--campus-text-1, #1A202C); }
.benefit-item__sub { font-size: 12px; color: var(--campus-text-3, #6B7685); margin-top: 2px; }

.price-line { text-align: center; margin-bottom: 8px; }
.price-line__hint { font-size: 13px; color: var(--campus-text-3, #6B7685); }
.price-line__num { font-size: 24px; font-weight: 800; color: var(--campus-primary); }

/* 底部操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  background: var(--glass-strong);
  border-top: 1px solid var(--glass-border);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  padding: 14px 16px calc(env(safe-area-inset-bottom) + 14px);
  z-index: 50;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}
.action-bar__cta {
  width: 100%;
  padding: 14px;
  background: var(--grad-primary);
  color: #FFF;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
}
.action-bar__skip {
  font-size: 13px;
  color: var(--campus-text-3, #6B7685);
  padding: 6px 12px;
}
</style>