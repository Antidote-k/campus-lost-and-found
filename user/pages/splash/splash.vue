<template>
  <view class="page-shell splash-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <view class="splash-content">
      <view class="splash-logo">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="50,18 10,36 50,54 90,36" fill="var(--campus-primary)" opacity="0.9"/>
          <line x1="50" y1="54" x2="50" y2="62" stroke="var(--campus-primary)" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="50" cy="65" r="2.5" fill="var(--campus-primary)"/>
          <path d="M18,38 L18,46 C18,48 32,56 50,56 C68,56 82,48 82,46 L82,38" stroke="var(--campus-primary)" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="72" y1="66" x2="88" y2="82" stroke="var(--campus-primary)" stroke-width="4" stroke-linecap="round"/>
          <circle cx="66" cy="60" r="10" stroke="var(--campus-primary)" stroke-width="3" fill="rgba(10, 186, 181, 0.10)"/>
          <circle cx="64" cy="58" r="2" fill="var(--campus-primary)"/>
        </svg>
      </view>

      <text class="splash-app-name">寻物AI</text>
      <text class="splash-subtitle">校园智能失物招领平台</text>

      <view class="splash-loading">
        <text class="splash-loading-dot"></text>
        <text class="splash-loading-dot"></text>
        <text class="splash-loading-dot"></text>
      </view>

      <button class="btn-gradient splash-enter" @tap="enter">立即进入</button>
      <text class="splash-version">v1.0.0</text>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { userStore } from '../../store/user'

const ONBOARDED_KEY = 'campus_onboarded'

// 启动去向：首次启动→引导页；已完成引导且已登录→首页；已引导未登录→登录页
function goNext () {
  let onboarded = false
  try { onboarded = uni.getStorageSync(ONBOARDED_KEY) === true } catch (e) { console.warn('[splash] op failed:', e) }
  if (!onboarded) {
    uni.redirectTo({ url: '/pages/onboarding/onboarding' })
  } else if (userStore.isLoggedIn.value) {
    uni.switchTab({ url: '/pages/home/home' })
  } else {
    uni.redirectTo({ url: '/pages/login/login' })
  }
}

function enter () {
  goNext()
}

onLoad(() => {
  // 3 秒后自动进入，无需手动点击
  setTimeout(goNext, 3000)
})
</script>

<style scoped>
.splash-root {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(10,186,181,0.10) 0%, rgba(10,186,181,0.05) 40%, var(--campus-background) 100%);
  overflow: hidden;
}
.splash-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px;
  padding-top: calc(32px + env(safe-area-inset-top));
  padding-bottom: calc(32px + env(safe-area-inset-bottom));
  width: 100%;
}
.splash-logo {
  width: 100px;
  height: 100px;
  margin-bottom: 32px;
}
.splash-logo svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 4px 16px rgba(10,186,181,0.25));
}
.splash-app-name {
  font-family: var(--campus-font-title);
  font-size: 36px;
  font-weight: 700;
  color: var(--campus-primary);
  letter-spacing: -0.02em;
  margin-bottom: 12px;
}
.splash-subtitle {
  font-size: 15px;
  color: var(--campus-muted-foreground);
  letter-spacing: 0.04em;
  margin-bottom: 48px;
}
.splash-loading {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 48px;
}
.splash-loading-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--campus-primary);
  opacity: 0.25;
  animation: splashDotPulse 1.4s ease-in-out infinite;
}
.splash-loading-dot:nth-child(2) { animation-delay: 0.2s; }
.splash-loading-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes splashDotPulse {
  0%, 80%, 100% { opacity: 0.25; transform: scale(1); }
  40% { opacity: 1; transform: scale(1.3); }
}
.splash-enter {
  width: 200px;
  padding: 14px;
  font-size: 16px;
  margin-bottom: 24px;
}
.splash-enter::after { border: none; }
.splash-version {
  font-size: 11px;
  color: var(--campus-neutral-400);
}
</style>
