<template>
  <view class="page-shell xc-root">
    <view class="xc-mask" @tap="later"></view>

    <view class="xc-card">
      <view class="xc-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M11 8v3l2 2"/></svg>
      </view>

      <text class="xc-title">发现新版本</text>
      <text class="xc-version">v1.1.0</text>

      <view class="xc-log">
        <text class="xc-log-title">更新内容</text>
        <view class="xc-log-item" v-for="(item, i) in logs" :key="i">
          <text class="xc-log-dot"></text>
          <text>{{ item }}</text>
        </view>
      </view>

      <text class="xc-size">更新大小：<text class="xc-size-num">25.6MB</text></text>

      <button class="btn-gradient xc-btn" @tap="update">立即更新</button>
      <view class="xc-link" @tap="later">稍后</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const logs = ref([
  '新增AI智能监控功能，自动追踪疑似物品',
  '优化匹配算法，提升识别准确率至98%',
  '修复已知问题，提升系统稳定性'
])

function update () {
  // 小程序环境：使用 wx.getUpdateManager
  // #ifdef MP-WEIXIN
  const updateManager = uni.getUpdateManager()
  if (updateManager) {
    updateManager.onCheckForUpdate((res) => {
      if (res.hasUpdate) {
        uni.showToast({ title: '已开始更新，请稍候', icon: 'success' })
        updateManager.onUpdateReady(() => {
          updateManager.applyUpdate()
        })
      } else {
        uni.showToast({ title: '已是最新版本', icon: 'none' })
        setTimeout(() => uni.navigateBack(), 1000)
      }
    })
    updateManager.onUpdateFailed(() => {
      uni.showToast({ title: '更新失败，请稍后重试', icon: 'none' })
    })
  } else {
    uni.showToast({ title: '已开始更新，请在应用商店查看', icon: 'success' })
  }
  // #endif
  // #ifndef MP-WEIXIN
  uni.showToast({ title: '已开始更新，请在应用商店查看', icon: 'success' })
  // #endif
}
function later () {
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
  overflow: hidden;
  box-shadow: 0 20px 48px rgba(0, 0, 0, .25);
}
.xc-icon {
  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: var(--grad-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 8px 24px rgba(10, 186, 181, .25);
}
.xc-icon svg { width: 36px; height: 36px; color: #FFF; }
.xc-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 4px; }
.xc-version { font-size: 13px; color: var(--campus-primary); margin-bottom: 16px; }
.xc-log {
  background: var(--campus-neutral-100);
  border-radius: 12px;
  padding: 16px;
  text-align: left;
  margin-bottom: 12px;
}
.xc-log-title { font-size: 13px; color: var(--campus-muted-foreground); font-weight: 500; margin-bottom: 10px; }
.xc-log-item { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 8px; font-size: 14px; color: #4A5568; line-height: 1.5; }
.xc-log-item:last-child { margin-bottom: 0; }
.xc-log-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--campus-primary); flex-shrink: 0; margin-top: 7px; }
.xc-size { font-size: 13px; color: var(--campus-muted-foreground); margin-bottom: 20px; }
.xc-size-num { color: var(--campus-primary); font-weight: 500; }
.xc-btn {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 10px;
}
.xc-btn::after { border: none; }
.xc-link {
  font-size: 14px;
  color: var(--campus-muted-foreground);
  text-align: center;
  padding: 8px;
}
</style>
