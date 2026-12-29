<template>
  <view class="page-shell pg-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="拍照引导" />
    <GuideTips :steps="guideSteps" storage-key="guide_shown_register_photo" />

    <view class="content">
      <view class="step-bar">
        <view class="step-dot active"></view>
        <view class="step-dot"></view>
        <view class="step-dot"></view>
        <view class="step-dot"></view>
        <view class="step-dot"></view>
      </view>

      <text class="section-title">拍一张好照片</text>
      <text class="section-desc">从不同角度拍摄物品，AI 将自动识别物品信息，帮助更多同学找到失物。</text>

      <view class="angle-grid" data-guide="reg-angle-grid">
        <view class="angle-card" v-for="(a, i) in angles" :key="i">
          <view v-if="a.badge" class="angle-badge">{{ a.badge }}</view>
          <view class="angle-icon">{{ a.emoji }}</view>
          <text class="angle-title">{{ a.title }}</text>
          <text class="angle-desc">{{ a.desc }}</text>
        </view>
      </view>

      <view class="tip-box">
        <text class="tip-emoji">💡</text>
        <text class="tip-text">建议在光线充足的环境下拍摄，放置在纯色背景上效果更佳。AI 识别准确率可提升至 <text class="hl">92%</text>。</text>
      </view>

      <view class="quota-banner">
        <text class="quota-text">登记额度：<text class="quota-count">{{ quotaText() }}</text></text>
      </view>

      <button class="btn-gradient cta-btn" data-guide="reg-start-btn" @tap="onStart">开始拍照</button>
      <view class="skip" @tap="onSkip">跳过引导</view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import GuideTips from '../../components/guide-tips.vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireRegistrationQuota } from '../../utils/memberGate'
import { userStore } from '../../store/user'
import { REGISTER_FREE_LIMIT } from '../../store/user'

const angles = [
  { emoji: '📷', title: '正面', desc: '拍摄物品正面，展示整体外观', badge: '推荐' },
  { emoji: '🔍', title: '细节', desc: '品牌标志、型号等特征' },
  { emoji: '⚠️', title: '瑕疵', desc: '划痕、磨损等辨别痕迹' },
  { emoji: '🎒', title: '配件', desc: '充电器、包装盒等附属物' }
]

// 登记丢失物品：免费用户最多 5 件，会员不限量；满额才引导升级。
onLoad(() => {
  requireRegistrationQuota('/pages/home/home', 'replace')
})

const remaining = () => userStore.registeredRemaining()
const quotaText = () => {
  const r = remaining()
  if (r === Infinity) return '会员不限量'
  return `今日还可登记 ${r}/${REGISTER_FREE_LIMIT} 件`
}

const onStart = () => uni.navigateTo({ url: '/pages/register-camera/register-camera' })
const onSkip = () => uni.navigateTo({ url: '/pages/register-edit/register-edit' })

// 新手指引步骤
const guideSteps = [
{ target: 'reg-angle-grid', title: '拍摄角度', content: '按这几个角度拍，AI识别更准' },
{ target: 'reg-start-btn', title: '开始拍照', content: '准备好了就点这里开始拍摄' }
]
</script>

<style scoped>
.pg-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.step-bar { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 0 22px; }
.step-dot { height: 6px; border-radius: 9999px; background: var(--campus-neutral-200); width: 28px; }
.step-dot.active { width: 44px; background: var(--campus-primary); }

.section-title { display: block; font-size: 24px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); letter-spacing: -0.02em; margin-bottom: 8px; }
.section-desc { display: block; font-size: 14px; color: #6B7685; line-height: 1.55; margin-bottom: 22px; }

.angle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 28px; }
.angle-card {
  background: #FFF; border: 1px solid var(--campus-border); border-radius: 16px;
  padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 10px;
  box-shadow: var(--sh-soft); position: relative;
}
.angle-icon {
  width: 72px; height: 56px; border-radius: 12px;
  background: rgba(10,186,181,.10); display: flex; align-items: center; justify-content: center;
  font-size: 30px;
}
.angle-title { font-size: 13px; font-weight: 600; color: #2D3748; }
.angle-desc { font-size: 11px; color: #9AA3AE; text-align: center; line-height: 1.45; }
.angle-badge { position: absolute; top: 10px; right: 10px; font-size: 10px; color: #3B82F6; font-weight: 600; background: rgba(59,130,246,.10); padding: 2px 8px; border-radius: 9999px; }

.tip-box {
  background: rgba(10,186,181,.10); border-radius: 12px; padding: 14px 16px;
  display: flex; gap: 10px; align-items: flex-start; margin-bottom: 28px;
}
.tip-emoji { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
.tip-text { font-size: 13px; color: #4A5565; line-height: 1.5; }
.hl { color: var(--campus-primary); font-weight: 600; }

.cta-btn { width: 100%; padding: 15px; border-radius: 12px; font-size: 16px; min-height: 52px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.skip { text-align: center; margin-top: 12px; font-size: 14px; color: #9AA3AE; }

.quota-banner { background: rgba(245,158,11,.10); border-radius: 10px; padding: 10px 14px; margin-bottom: 18px; text-align: center; }
.quota-text { font-size: 13px; color: #92400E; }
.quota-count { font-weight: 700; color: #D97706; }
</style>