<template>
  <view class="page-shell ie-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="公共待认领池" />
    <view class="content">
      <view class="empty">
        <view class="empty-illu">
          <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
            <circle cx="100" cy="100" r="80" fill="#F0F3F5"/>
            <circle cx="90" cy="85" r="35" stroke="#CDD3D9" stroke-width="4" fill="none"/>
            <line x1="116" y1="111" x2="145" y2="140" stroke="#CDD3D9" stroke-width="4" stroke-linecap="round"/>
            <path d="M82 75 C82 62 98 58 98 70" stroke="#9AA3AE" stroke-width="3" stroke-linecap="round" fill="none"/>
            <circle cx="88" cy="82" r="2.5" fill="#9AA3AE"/>
            <circle cx="140" cy="60" r="3" fill="#E4E8EC"/>
            <circle cx="55" cy="65" r="2" fill="#E4E8EC"/>
            <circle cx="60" cy="120" r="2.5" fill="#E4E8EC"/>
            <circle cx="135" cy="105" r="2" fill="#E4E8EC"/>
            <path d="M60 140 Q100 155 140 140" stroke="rgba(10,186,181,0.20)" stroke-width="2" fill="none"/>
          </svg>
        </view>
        <view class="empty-title">暂无符合条件的物品</view>
        <view class="empty-desc">当前筛选条件下没有找到物品，试试调整筛选条件或浏览全部物品</view>
        <view class="empty-actions">
          <button class="btn-primary" @tap="onBrowse">浏览全部</button>
          <button class="btn-secondary" @tap="onUpload">上传拾取物品</button>
        </view>
      </view>

      <view class="tips">
        <view class="tips-title">找回小贴士</view>
        <view class="tip-item" v-for="(t, i) in tips" :key="i">
          <view class="tip-dot"></view><text>{{ t }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'

const tips = ['尝试减少筛选条件以扩大搜索范围', '定期查看公共池，新物品随时更新', '开启AI监控，自动匹配拾取物品']
const onBrowse = () => uni.switchTab({ url: '/pages/public-pool/public-pool' })
const onUpload = () => uni.navigateTo({ url: '/pages/upload-entry/upload-entry' })
</script>

<style scoped>
.ie-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }
.empty { display: flex; flex-direction: column; align-items: center; padding: 56px 24px 36px; text-align: center; }
.empty-illu { width: 200px; height: 200px; margin-bottom: 20px; }
.empty-title { font-size: 18px; font-weight: 700; color: #2D3748; font-family: var(--campus-font-title); margin-bottom: 8px; }
.empty-desc { font-size: 14px; color: #9AA3AE; max-width: 280px; line-height: 1.6; margin-bottom: 28px; }
.empty-actions { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 260px; }
.btn-primary { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 12px; background: var(--grad-primary); color: #FFF; font-size: 16px; font-weight: 600; min-height: 52px; box-shadow: 0 8px 20px rgba(10,186,181,.28); }
.btn-secondary { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 12px; background: var(--glass-strong); border: 1px solid var(--glass-border); color: #6B7685; font-size: 15px; font-weight: 500; min-height: 52px; }
button { border: none; background: none; -webkit-appearance: none; }
.tips { margin-top: 28px; text-align: center; }
.tips-title { font-size: 12px; font-weight: 600; color: #CDD3D9; letter-spacing: .04em; margin-bottom: 10px; }
.tip-item { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: #9AA3AE; margin-bottom: 6px; }
.tip-dot { width: 4px; height: 4px; border-radius: 9999px; background: #CDD3D9; flex-shrink: 0; }
</style>
