<template>
  <view class="page-shell us-root">
    <view class="ambient ambient--mint"></view>

    <app-header title="上传成功" />

    <view class="content">
      <view class="check-wrap">
        <view class="check-circle">
          <svg class="check-svg" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 12 10 16 18 8"/></svg>
        </view>
        <view class="check-ring"></view>
      </view>

      <view class="points-badge">
        <text class="points-text">⭐ +10 积分</text>
      </view>

      <text class="success-title">上传成功！</text>
      <text class="success-sub">物品信息已提交，AI 系统将自动匹配失主</text>

      <view class="honor-card">
        <view class="honor-icon">🏅</view>
        <view class="honor-info">
          <text class="honor-label">荣誉徽章</text>
          <text class="honor-title">拾金不昧</text>
          <text class="honor-desc">累计 12 次，校园美德先锋</text>
        </view>
      </view>

      <view class="action-section">
        <button class="btn-gradient btn-primary" @tap="onStatus">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          查看匹配状态
        </button>
        <button class="btn-secondary" @tap="onAgain">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
          继续上传物品
        </button>
        <view class="us-home-link" @tap="onHome">返回首页</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'

const onStatus = () => uni.navigateTo({ url: '/pages/upload-record/upload-record' })
const onAgain = () => uni.navigateTo({ url: '/pages/upload-entry/upload-entry' })
const onHome = () => uni.switchTab({ url: '/pages/home/home' })
</script>

<style scoped>
.us-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 30px 14px 40px; display: flex; flex-direction: column; align-items: center; }

.check-wrap { width: 120px; height: 120px; margin-bottom: 26px; position: relative; }
.check-circle {
  width: 120px; height: 120px; border-radius: 50%;
  background: linear-gradient(135deg, #22C55E, #16A34A);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 8px 32px rgba(34,197,94,.30);
  animation: check-pop .5s cubic-bezier(.175,.885,.32,1.275);
}
@keyframes check-pop { 0% { transform: scale(0); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.check-svg { width: 56px; height: 56px; stroke-dasharray: 80; stroke-dashoffset: 80; animation: check-draw .6s .3s ease forwards; }
@keyframes check-draw { to { stroke-dashoffset: 0; } }
.check-ring { position: absolute; inset: -8px; border-radius: 50%; border: 2px solid rgba(34,197,94,.20); animation: ring-expand .8s .2s ease forwards; opacity: 0; }
@keyframes ring-expand { 0% { transform: scale(.8); opacity: 0; } 50% { opacity: 1; } 100% { transform: scale(1.1); opacity: 0; } }

.points-badge {
  background: rgba(245,158,11,.10); border: 1px solid rgba(245,158,11,.20);
  border-radius: 9999px; padding: 8px 20px; margin-bottom: 22px;
  animation: badge-slide .5s .6s ease both;
}
@keyframes badge-slide { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.points-text { font-size: 15px; font-weight: 700; color: #F59E0B; }

.success-title { font-size: 24px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); margin-bottom: 8px; animation: fade-up .4s .4s ease both; }
.success-sub { font-size: 14px; color: #6B7685; text-align: center; margin-bottom: 26px; line-height: 1.55; animation: fade-up .4s .5s ease both; }
@keyframes fade-up { from { transform: translateY(12px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

.honor-card {
  width: 100%; background: linear-gradient(135deg, rgba(10,186,181,.06), rgba(10,186,181,.02));
  border: 1px solid rgba(10,186,181,.15); border-radius: 16px; padding: 22px;
  display: flex; align-items: center; gap: 16px; margin-bottom: 38px; animation: fade-up .4s .7s ease both;
}
.honor-icon { width: 56px; height: 56px; border-radius: 16px; background: var(--grad-primary); display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }
.honor-info { flex: 1; }
.honor-label { font-size: 11px; font-weight: 600; color: var(--campus-primary); text-transform: uppercase; letter-spacing: .06em; display: block; margin-bottom: 4px; }
.honor-title { font-size: 18px; font-weight: 700; color: #1A202C; }
.honor-desc { font-size: 12px; color: #9AA3AE; margin-top: 2px; display: block; }

.action-section { width: 100%; display: flex; flex-direction: column; gap: 10px; animation: fade-up .4s .9s ease both; }
.btn-primary { width: 100%; padding: 12px 20px; border-radius: 12px; font-size: 15px; font-weight: 600; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-primary svg { width: 18px; height: 18px; flex-shrink: 0; }
.btn-secondary { width: 100%; padding: 11px 20px; border-radius: 12px; font-size: 14px; font-weight: 500; background: #FFF; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); min-height: 42px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-secondary svg { width: 17px; height: 17px; flex-shrink: 0; }
.us-home-link { text-align: center; font-size: 14px; color: #6B7685; padding: 6px 0; margin-top: 2px; }
</style>
