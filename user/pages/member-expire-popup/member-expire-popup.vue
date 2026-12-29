<template>
  <view class="expire-root">
    <view class="expire-mask" @tap="later"></view>

    <view class="expire-card">
      <view class="expire-card__bar"></view>
      <view class="expire-close" @tap="later">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7685" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </view>

      <view class="expire-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
      </view>

      <view class="expire-title">会员即将到期</view>
      <view class="expire-subtitle">你的 AI 智能匹配会员权益即将失效</view>

      <view class="expire-countdown">
        <text class="expire-countdown__num">{{ daysLeft > 0 ? daysLeft : '已' }}</text>
        <text class="expire-countdown__unit">{{ daysLeft > 0 ? '天后到期' : '到期' }}</text>
      </view>

      <button class="expire-btn" @tap="renew">立即续费</button>
      <view class="expire-link" @tap="later">稍后提醒</view>
    </view>
  </view>
</template>

<script setup>
// 此页面建议改为组件嵌入使用，当前为独立页面模式需注意返回栈深度
// 若页面栈为空时调用 navigateBack 可能无响应, 建议在调用方提前检查
import { computed } from 'vue'
import { userStore } from '../../store/user'

const daysLeft = computed(() => {
  const exp = userStore.state.userInfo && userStore.state.userInfo.memberExpire
  if (!exp) return 0
  const t = new Date(String(exp).replace(/-/g, '/')).getTime()
  if (isNaN(t)) return 0
  return Math.max(0, Math.ceil((t - Date.now()) / (24 * 3600 * 1000)))
})

function renew () {
  uni.navigateTo({ url: '/pages/membership-plan/membership-plan' })
}
function later () {
  uni.navigateBack()
}
</script>

<style scoped>
.expire-root {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 100;
}
.expire-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .5);
}
.expire-card {
  position: relative;
  width: 100%;
  max-width: 320px;
  background: #FFF;
  border-radius: 20px;
  padding: 32px 24px 24px;
  text-align: center;
  overflow: hidden;
  box-shadow: 0 20px 48px rgba(0, 0, 0, .25);
}
.expire-card__bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 4px;
  background: linear-gradient(90deg, #FAAD14, #FADB14, #FAAD14);
}
.expire-close {
  position: absolute;
  top: 12px; right: 12px;
  width: 32px; height: 32px; border-radius: 50%;
  background: #F7F9FA;
  display: flex; align-items: center; justify-content: center;
}
.expire-icon {
  width: 72px; height: 72px; border-radius: 50%;
  background: linear-gradient(135deg, #FAAD14, #FADB14);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 8px 24px rgba(250, 173, 20, .3);
}
.expire-icon svg { width: 36px; height: 36px; color: #FFF; }
.expire-title { font-size: 20px; font-weight: 800; color: var(--campus-text-1, #1A202C); margin-bottom: 6px; }
.expire-subtitle { font-size: 14px; color: var(--campus-text-3, #6B7685); margin-bottom: 8px; }
.expire-countdown {
  display: inline-flex; align-items: center; gap: 4px;
  background: rgba(250, 173, 20, .08);
  border-radius: 8px; padding: 8px 16px; margin-bottom: 24px;
}
.expire-countdown__num { font-size: 20px; font-weight: 800; color: #FAAD14; }
.expire-countdown__unit { font-size: 13px; color: var(--campus-text-3, #6B7685); }
.expire-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #FAAD14, #FADB14);
  border: none; border-radius: 12px;
  font-size: 16px; color: #FFF; font-weight: 700;
  box-shadow: 0 4px 12px rgba(250, 173, 20, .3);
  margin-bottom: 12px;
}
.expire-btn::after { border: none; }
.expire-link { font-size: 14px; color: var(--campus-text-3, #6B7685); padding: 8px; }
</style>
