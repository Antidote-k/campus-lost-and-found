<template>
  <view class="page-shell ob-root">
    <view class="ambient ambient--mint"></view>

    <view class="ob-skip" @tap="finish">跳过</view>

    <view class="ob-content">
      <!-- 步骤 1 -->
      <view class="ob-card" v-show="activeStep === 0">
        <text class="ob-step-number">1</text>
        <view class="ob-icon">
          <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="6" width="24" height="40" rx="4" stroke="var(--campus-primary)" stroke-width="2.2" fill="rgba(10, 186, 181, 0.10)"/>
            <line x1="20" y1="40" x2="28" y2="40" stroke="var(--campus-primary)" stroke-width="1.5" stroke-linecap="round"/>
            <rect x="28" y="14" width="18" height="13" rx="2.5" stroke="var(--campus-primary)" stroke-width="2" fill="#FFFFFF"/>
            <circle cx="37" cy="20.5" r="3.5" stroke="var(--campus-primary)" stroke-width="1.8" fill="none"/>
            <polygon points="33,11 31,14 35,14" fill="var(--campus-primary)" opacity="0.6"/>
            <line x1="37" y1="30" x2="37" y2="38" stroke="var(--campus-primary)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 2"/>
          </svg>
        </view>
        <text class="ob-step-title">拾到东西？</text>
        <text class="ob-step-desc">拍一张上传，AI自动提取信息入库</text>
      </view>

      <!-- 步骤 2 -->
      <view class="ob-card" v-show="activeStep === 1">
        <text class="ob-step-number">2</text>
        <view class="ob-icon">
          <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="12" stroke="var(--campus-primary)" stroke-width="2.5" fill="rgba(10, 186, 181, 0.10)"/>
            <line x1="33" y1="33" x2="46" y2="46" stroke="var(--campus-primary)" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="20" cy="20" r="1.5" fill="var(--campus-primary)"/>
            <circle cx="40" cy="14" r="7" fill="#22C55E" opacity="0.9"/>
            <polyline points="36,14 39,17 44,11" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </view>
        <text class="ob-step-title">丢了东西？</text>
        <text class="ob-step-desc">去公共池逛逛，发现你的物品一键认领</text>
      </view>

      <!-- 步骤 3 -->
      <view class="ob-card" v-show="activeStep === 2">
        <text class="ob-step-number">3</text>
        <view class="ob-icon">
          <svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="14" width="32" height="24" rx="6" stroke="var(--campus-primary)" stroke-width="2.2" fill="rgba(10, 186, 181, 0.10)"/>
            <line x1="28" y1="14" x2="28" y2="8" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"/>
            <circle cx="28" cy="6" r="2.5" fill="var(--campus-primary)"/>
            <circle cx="21" cy="25" r="3" fill="var(--campus-primary)"/>
            <circle cx="35" cy="25" r="3" fill="var(--campus-primary)"/>
            <path d="M22,32 Q28,36 34,32" stroke="var(--campus-primary)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
            <rect x="18" y="38" width="20" height="4" rx="2" fill="var(--campus-primary)" opacity="0.5"/>
            <rect x="38" y="4" width="16" height="10" rx="3" fill="var(--campus-primary)" opacity="0.85"/>
            <text x="46" y="12" text-anchor="middle" font-size="6" font-weight="bold" fill="white" font-family="sans-serif">24h</text>
          </svg>
        </view>
        <text class="ob-step-title">AI替你找</text>
        <text class="ob-step-desc">开通会员，AI 24小时替你找东西</text>
      </view>
    </view>

    <view class="ob-footer">
      <view class="ob-dots">
        <text class="ob-dot" :class="{ 'ob-dot-active': i === activeStep }" v-for="(s, i) in steps" :key="i"></text>
      </view>
      <button class="btn-gradient ob-next" @tap="next">
        {{ activeStep === steps.length - 1 ? '开始使用' : '下一步' }}
      </button>
      <view class="ob-member" @tap="goMember">
        <text>了解会员权益</text>
        <svg viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const steps = [
  { title: '拾到东西？', desc: '拍一张上传，AI自动提取信息入库' },
  { title: '丢了东西？', desc: '去公共池逛逛，发现你的物品一键认领' },
  { title: 'AI替你找', desc: '开通会员，AI 24小时替你找东西' }
]
const activeStep = ref(0)

function next () {
  if (activeStep.value < steps.length - 1) {
    activeStep.value += 1
  } else {
    finish()
  }
}
function finish () {
  // 记录已完成引导，之后启动不再展示；然后进入登录页
  try { uni.setStorageSync('campus_onboarded', true) } catch (e) { console.warn('[onboarding] op failed:', e) }
  uni.redirectTo({ url: '/pages/login/login' })
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
function goMember () {
  uni.navigateTo({ url: '/pages/membership-guide/membership-guide' })
}

onLoad(() => {})
</script>

<style scoped>
.ob-root {
  min-height: 100vh;
  background: var(--campus-background);
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  padding-top: calc(24px + env(safe-area-inset-top));
  padding-bottom: calc(24px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}
.ob-skip {
  position: relative;
  z-index: 1;
  align-self: flex-end;
  font-size: 13px;
  color: var(--campus-neutral-400);
  padding: 8px 12px;
  border-radius: 8px;
}
.ob-content {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 0;
}
.ob-card {
  width: 100%;
  background: var(--campus-card);
  border: 1px solid var(--campus-border);
  border-radius: var(--campus-radius-large);
  padding: 24px;
  box-shadow: var(--campus-shadow-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
}
.ob-step-number {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background: var(--campus-primary-soft);
  color: var(--campus-primary);
  font-family: var(--campus-font-title);
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ob-icon {
  width: 120px;
  height: 120px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(10,186,181,0.10) 0%, rgba(10,186,181,0.03) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 8px 0 20px;
}
.ob-icon svg { width: 56px; height: 56px; }
.ob-step-title {
  font-family: var(--campus-font-title);
  font-size: 20px;
  font-weight: 700;
  color: var(--campus-foreground);
  margin-bottom: 8px;
  letter-spacing: -0.01em;
}
.ob-step-desc {
  font-size: 15px;
  color: var(--campus-muted-foreground);
  line-height: 1.55;
  max-width: 280px;
}
.ob-footer {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding-top: 16px;
}
.ob-dots {
  display: flex;
  gap: 8px;
  align-items: center;
}
.ob-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background: var(--campus-neutral-300);
  transition: background-color 150ms ease;
}
.ob-dot-active {
  width: 24px;
  border-radius: 9999px;
  background: var(--campus-primary);
}
.ob-next {
  width: 100%;
  padding: 14px;
  font-size: 16px;
}
.ob-next::after { border: none; }
.ob-member {
  font-size: 13px;
  color: var(--campus-primary);
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.ob-member svg { width: 14px; height: 14px; }
</style>
