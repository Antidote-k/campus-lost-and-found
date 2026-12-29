<template>
  <view class="page-shell xc-root">
    <view class="xc-mask" @tap="cancel"></view>

    <view class="xc-card">
      <view class="xc-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
      </view>

      <text class="xc-title">确认删除该物品登记？</text>
      <text class="xc-desc">该操作将从系统中移除此物品的所有信息</text>

      <view class="xc-warn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <text>删除后操作不可恢复，已有的匹配记录和监控任务也将一并清除。</text>
      </view>

      <view class="xc-mini">
        <view class="xc-thumb">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </view>
        <view class="xc-mini-info">
          <text class="xc-mini-name">银色Apple Watch S8</text>
          <text class="xc-mini-meta">丢失于体育馆更衣室</text>
        </view>
        <text class="xc-mini-badge">丢失</text>
      </view>

      <button class="btn-danger xc-btn" @tap="confirm">确认删除</button>
      <button class="btn-ghost xc-btn" @tap="cancel">取消</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { deleteItem } from '../../api/items'

const itemId = ref('')

async function confirm () {
  if (!itemId.value) {
    uni.showToast({ title: '物品信息缺失', icon: 'none' })
    return
  }
  try {
    await deleteItem(itemId.value)
    uni.showToast({ title: '已删除物品', icon: 'success' })
    setTimeout(() => uni.navigateBack({ delta: 2 }), 600)
  } catch (_) {
    uni.showToast({ title: '删除失败，请重试', icon: 'none' })
  }
}
function cancel () {
  uni.navigateBack()
}

onLoad((q) => {
  itemId.value = q.id || q.itemId || ''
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
  background: rgba(255, 77, 79, .1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.xc-icon svg { width: 28px; height: 28px; color: #FF4D4F; }
.xc-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 8px; }
.xc-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; margin-bottom: 4px; }
.xc-warn {
  background: rgba(255, 77, 79, .05);
  border: 1px solid rgba(255, 77, 79, .15);
  border-radius: 10px;
  padding: 10px 14px;
  margin: 12px 0 20px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  text-align: left;
}
.xc-warn svg { width: 16px; height: 16px; color: #FF4D4F; flex-shrink: 0; margin-top: 1px; }
.xc-warn text { font-size: 13px; color: #FF4D4F; line-height: 1.5; }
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
.xc-mini-badge { font-size: 11px; color: var(--campus-primary); background: var(--campus-primary-soft); padding: 2px 8px; border-radius: 4px; flex-shrink: 0; }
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
