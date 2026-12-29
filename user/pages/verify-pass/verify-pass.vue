<template>
  <view class="page-shell vp-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="验证通过" />

    <view class="content vp-content">
      <view class="vp-check">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 12 10 16 18 8"/></svg>
      </view>

      <view class="vp-title">验证通过！</view>
      <view class="vp-sub">您的身份已确认为物品失主，可以前往招领中心领取</view>

      <view class="soft-card vp-info">
        <view class="vp-info__head">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <text>领取信息</text>
        </view>
        <view class="vp-row"><text class="vp-row__label">招领地点</text><text class="vp-row__value">图书馆 B栋 一楼前台</text></view>
        <view class="vp-row"><text class="vp-row__label">领取时间</text><text class="vp-row__value">工作日 9:00-17:00</text></view>
        <view class="vp-row vp-row--last"><text class="vp-row__label">拾取人</text><text class="vp-row__value">已确认等待中</text></view>
      </view>

      <button class="btn-gradient vp-btn" @tap="goClaim">前往招领中心</button>
      <button class="vp-btn-outline" @tap="goHome">返回首页</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 接收上游物品信息
const itemName = ref('')
onLoad((q) => { if (q?.name) itemName.value = q.name })

function goClaim () {
  uni.redirectTo({ url: '/pages/item-claimed/item-claimed' + (itemName.value ? '?name=' + encodeURIComponent(itemName.value) : '') })
}
function goHome () {
  uni.switchTab({ url: '/pages/home/home' })
}
</script>

<style scoped>
.vp-root { background: var(--grad-fresh, #F2F5F7); }
.vp-content { display: flex; flex-direction: column; align-items: center; }

.vp-check { width: 100px; height: 100px; border-radius: 50%; background: linear-gradient(135deg, #22C55E, #16A34A); display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 32px rgba(34,197,94,.3); margin-bottom: 28px; animation: vp-bounce .6s cubic-bezier(.175,.885,.32,1.275); }
.vp-check svg { width: 48px; height: 48px; }
@keyframes vp-bounce { 0% { transform: scale(0); } 60% { transform: scale(1.1); } 100% { transform: scale(1); } }

.vp-title { font-size: 28px; font-weight: 700; color: var(--campus-foreground, #1A202C); letter-spacing: -0.02em; margin-bottom: 8px; text-align: center; }
.vp-sub { font-size: 14px; color: var(--campus-muted-foreground, #6B7685); text-align: center; line-height: 1.55; margin-bottom: 32px; max-width: 300px; }

.vp-info { width: 100%; padding: 20px; margin-bottom: 32px; }
.vp-info__head { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); margin-bottom: 16px; }
.vp-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--hairline, rgba(10,186,181,.14)); }
.vp-row--last { border-bottom: none; }
.vp-row__label { font-size: 13px; color: var(--campus-neutral-400, #9AA3AE); }
.vp-row__value { font-size: 14px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); }

.vp-btn { width: 100%; padding: 14px; margin-bottom: 12px; }
.vp-btn-outline { width: 100%; padding: 13px; background: transparent; color: var(--campus-muted-foreground, #6B7685); border: 1.5px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-lg, 16px); font-size: 15px; font-weight: 500; }
.bottom-space { height: 16px; }
</style>
