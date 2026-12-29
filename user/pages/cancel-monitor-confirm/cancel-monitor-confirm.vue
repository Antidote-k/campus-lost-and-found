<template>
  <view class="page-shell xc-root">
    <view class="xc-mask" @tap="later"></view>

    <view class="xc-card">
      <view class="xc-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </view>

      <text class="xc-title">确认取消该物品的监控？</text>
      <text class="xc-desc">取消后，将不再对该物品进行AI智能监控。如有新匹配结果，你将不会收到通知。</text>

      <view class="xc-mini">
        <view class="xc-thumb">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </view>
        <view class="xc-mini-info">
          <text class="xc-mini-name">{{ itemName }}</text>
          <text class="xc-mini-meta">{{ itemLocation }}</text>
        </view>
        <text class="xc-mini-badge">监控中</text>
      </view>

      <button class="btn-danger xc-btn" @tap="confirm">确认取消</button>
      <button class="btn-ghost xc-btn" @tap="later">再想想</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { cancelMonitor } from '../../api/match.js'

const itemId = ref('')
const itemName = ref('物品')
const itemLocation = ref('')

async function confirm () {
  if (!itemId.value) {
    uni.showToast({ title: '缺少物品信息', icon: 'none' })
    return
  }
  try {
    await cancelMonitor(itemId.value)
    uni.showToast({ title: '已取消监控', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 600)
  } catch (e) {
    uni.showToast({ title: '取消失败，请重试', icon: 'none' })
  }
}
function later () {
  uni.navigateBack()
}

onLoad((q) => {
  itemId.value = q.id || q.itemId || ''
  itemName.value = q.name ? decodeURIComponent(q.name) : '物品'
  itemLocation.value = q.location ? decodeURIComponent(q.location) : ''
})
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
  background: rgba(255, 159, 10, .1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.xc-icon svg { width: 28px; height: 28px; color: #FF9F0A; }
.xc-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 8px; }
.xc-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; margin-bottom: 16px; }
.xc-mini {
  background: var(--campus-neutral-100);
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  text-align: left;
}
.xc-thumb {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #E8ECF0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}
.xc-thumb svg { width: 24px; height: 24px; color: #C4C9D1; }
.xc-mini-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.xc-mini-name { font-size: 14px; font-weight: 500; color: var(--campus-foreground); }
.xc-mini-meta { font-size: 12px; color: var(--campus-muted-foreground); }
.xc-mini-badge { font-size: 11px; color: #FF9F0A; background: rgba(255,159,10,.1); padding: 2px 8px; border-radius: 4px; flex-shrink: 0; }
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
