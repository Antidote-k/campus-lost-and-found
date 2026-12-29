<template>
  <view class="page-shell xc-root">
    <view class="xc-mask" @tap="cancel"></view>

    <view class="xc-card">
      <view class="xc-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      </view>

      <text class="xc-title">确定退出登录？</text>
      <text class="xc-desc">退出后需要重新登录才能使用你的账号，包括查看匹配记录和监控状态等功能。</text>

      <button class="btn-danger xc-btn" @tap="confirm">确认退出</button>
      <button class="btn-ghost xc-btn" @tap="cancel">取消</button>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '../../store/user.js'

const userStore = useUserStore()

function confirm () {
  userStore.logout()
  uni.reLaunch({ url: '/pages/login/login' })
}
function cancel () {
  uni.navigateBack()
}

onLoad(() => {})
</script>

<style scoped>
.xc-root {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 100;
}
.xc-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .5);
}
.xc-card {
  position: relative;
  width: 100%;
  max-width: 320px;
  background: #FFF;
  border-radius: 20px;
  padding: 32px 24px 24px;
  text-align: center;
  box-shadow: 0 20px 48px rgba(0, 0, 0, .25);
}
.xc-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--campus-primary-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.xc-icon svg { width: 28px; height: 28px; color: var(--campus-primary); }
.xc-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 8px; }
.xc-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; margin-bottom: 28px; }
.xc-btn {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}
.xc-btn::after { border: none; }
.btn-danger {
  background: #FF4D4F;
  color: #FFF;
  border: none;
  margin-bottom: 10px;
}
.btn-ghost {
  background: var(--campus-neutral-100);
  color: var(--campus-muted-foreground);
  border: none;
}
</style>
