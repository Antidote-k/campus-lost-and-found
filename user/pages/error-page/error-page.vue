<template>
  <view class="page-shell ep-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="出错了" />

    <view class="ep-content">
      <view class="ep-icon">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="50" fill="rgba(10,186,181,.08)" stroke="rgba(10,186,181,.2)" stroke-width="2"/>
          <circle cx="60" cy="45" r="18" fill="rgba(10,186,181,.12)"/>
          <circle cx="53" cy="42" r="3" fill="var(--campus-primary)"/>
          <circle cx="67" cy="42" r="3" fill="var(--campus-primary)"/>
          <path d="M52 52 C56 56, 64 56, 68 52" stroke="var(--campus-primary)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
          <path d="M38 30 L30 22" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"/>
          <path d="M82 30 L90 22" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"/>
          <circle cx="30" cy="22" r="4" fill="rgba(10,186,181,.3)"/>
          <circle cx="90" cy="22" r="4" fill="rgba(10,186,181,.3)"/>
          <path d="M75 70 L60 82 L45 70" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <rect x="40" y="72" width="40" height="4" rx="2" fill="rgba(10,186,181,.2)"/>
        </svg>
      </view>

      <text class="ep-code">404</text>
      <text class="ep-title">页面走丢了</text>
      <text class="ep-desc">抱歉，你访问的页面不存在或已被移除。\n请检查网址是否正确，或返回首页重新浏览。</text>

      <view class="ep-actions">
        <button class="btn-gradient ep-btn" @tap="goHome">返回首页</button>
        <button class="ep-btn ep-btn--ghost" @tap="retry">重试</button>
      </view>

      <view class="ep-report" @tap="reportProblem">
        <svg viewBox="0 0 24 24" fill="none" stroke="#6B7685" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
        <text>报告问题</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'

function goHome () {
  uni.switchTab({ url: '/pages/home/home' })
}
function retry () {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/home/home' })
  }
}
function reportProblem () {
  uni.navigateTo({ url: '/pages/help-feedback/help-feedback' })
}
</script>

<style scoped>
.ep-root {
  min-height: 100vh;
  background: var(--grad-fresh);
}
.ep-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 40px 24px;
}
.ep-icon {
  width: 120px;
  height: 120px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ep-code {
  font-size: 96px;
  font-weight: 800;
  background: var(--text-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  line-height: 1;
  margin-bottom: 16px;
}
.ep-title { font-size: 22px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 8px; }
.ep-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; margin-bottom: 32px; white-space: pre-line; }
.ep-actions { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 320px; }
.ep-btn {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}
.ep-btn::after { border: none; }
.ep-btn--ghost {
  background: var(--campus-card);
  border: 1px solid var(--campus-border);
  color: var(--campus-foreground);
}
.ep-report {
  margin-top: 16px;
  font-size: 13px;
  color: var(--campus-muted-foreground);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.ep-report svg { width: 14px; height: 14px; }
</style>
