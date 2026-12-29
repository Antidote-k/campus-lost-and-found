<template>
  <view class="sort-page">
    <view class="overlay" @tap="close"></view>
    <view class="sheet">
      <view class="sheet-handle"><view class="handle-bar"></view></view>
      <view class="sheet-header"><text class="sheet-title">排序方式</text></view>
      <view class="sort-list">
        <view class="sort-item" :class="{ 'is-on': active === 0 }" @tap="select(0)">
          <view class="sort-left">
            <view class="sort-icon" style="background:rgba(10,186,181,.1);color:var(--campus-primary)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </view>
            <view class="sort-text"><view class="sort-name">最新上传</view><view class="sort-desc">按物品上传时间倒序排列</view></view>
          </view>
          <view class="radio" :class="{ 'radio--on': active === 0 }"><view class="radio-dot"></view></view>
        </view>

        <view class="sort-item" :class="{ 'is-on': active === 1 }" @tap="select(1)">
          <view class="sort-left">
            <view class="sort-icon" style="background:rgba(59,130,246,.1);color:#3B82F6">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </view>
            <view class="sort-text"><view class="sort-name">最多浏览</view><view class="sort-desc">按浏览量从高到低排列</view></view>
          </view>
          <view class="radio" :class="{ 'radio--on': active === 1 }"><view class="radio-dot"></view></view>
        </view>

        <view class="sort-item" :class="{ 'is-on': active === 2 }" @tap="select(2)">
          <view class="sort-left">
            <view class="sort-icon" style="background:rgba(139,92,246,.1);color:#8B5CF6">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </view>
            <view class="sort-text"><view class="sort-name">距离最近</view><view class="sort-desc">按拾取地点距你当前位置</view></view>
          </view>
          <view class="radio" :class="{ 'radio--on': active === 2 }"><view class="radio-dot"></view></view>
        </view>

        <view class="sort-item" :class="{ 'is-on': active === 3 }" @tap="select(3)">
          <view class="sort-left">
            <view class="sort-icon" style="background:rgba(245,158,11,.1);color:#F59E0B">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            </view>
            <view class="sort-text"><view class="sort-name">匹配度最高</view><view class="sort-desc">按AI匹配评分从高到低</view></view>
          </view>
          <view class="radio" :class="{ 'radio--on': active === 3 }"><view class="radio-dot"></view></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue'
const active = ref(0)
const instance = getCurrentInstance()
const select = (i) => {
  active.value = i
  const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
  if (eventChannel) {
    eventChannel.emit('sortSelected', { sortKey: i })
  }
  setTimeout(() => uni.navigateBack(), 200)
}
const close = () => uni.navigateBack()
</script>

<style scoped>
.sort-page { position: fixed; inset: 0; z-index: 200; }
.overlay { position: absolute; inset: 0; background: rgba(15,20,25,.45); backdrop-filter: blur(4px); }
.sheet { position: absolute; bottom: 0; left: 0; right: 0; margin: 0 auto; max-width: 480px; background: #FFF; border-radius: 20px 20px 0 0; box-shadow: 0 -12px 32px rgba(0,0,0,.12); padding-bottom: env(safe-area-inset-bottom); }
.sheet-handle { display: flex; justify-content: center; padding: 10px 0 4px; }
.handle-bar { width: 36px; height: 4px; border-radius: 9999px; background: #E4E8EC; }
.sheet-header { padding: 12px 20px 8px; }
.sheet-title { font-size: 18px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); }
.sort-list { padding: 0 20px 20px; }
.sort-item { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.sort-item:last-child { border-bottom: none; }
.sort-item.is-on { /* 高亮态由内部元素表达 */ }
.sort-left { display: flex; align-items: center; gap: 12px; }
.sort-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.sort-name { font-size: 15px; color: #2D3748; font-weight: 500; }
.sort-item.is-on .sort-name { color: var(--campus-primary); font-weight: 600; }
.sort-desc { font-size: 12px; color: #CDD3D9; margin-top: 1px; }
.radio { width: 22px; height: 22px; border-radius: 9999px; border: 2px solid var(--campus-border); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.radio--on { border-color: var(--campus-primary); }
.radio-dot { width: 12px; height: 12px; border-radius: 9999px; background: var(--campus-primary); }
</style>
