<template>
  <view class="page-shell cr-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="认领提醒" />

    <view class="content">
      <!-- Warning -->
      <view class="warning-area">
        <view class="warning-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </view>
        <text class="warning-title">今日认领次数已用完</text>
        <text class="warning-desc">您今日的免费认领次数已达上限（3次/天）</text>
      </view>

      <!-- Usage Card -->
      <view class="usage-card soft-card">
        <text class="card-title">今日认领情况</text>
        <view class="progress-section">
          <view class="progress-header">
            <text class="used">已用 3/3 次</text>
            <text class="total">每日上限 3 次</text>
          </view>
          <view class="progress-bar"><view class="progress-bar__fill"></view></view>
        </view>
        <view class="usage-stats">
          <view class="stat-item">
            <text class="stat-value red mono">3</text>
            <text class="stat-label">今日已认领</text>
          </view>
          <view class="stat-item">
            <text class="stat-value green mono">0</text>
            <text class="stat-label">剩余次数</text>
          </view>
        </view>
      </view>

      <!-- Upgrade Card -->
      <view class="upgrade-card">
        <view class="upgrade-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          会员特权
        </view>
        <text class="upgrade-title">升级会员解锁更多权益</text>
        <view class="price">仅需 <text class="price-num">¥9.90</text>/月</view>
        <view class="features">
          <view class="feature-tag">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <text>不限量登记</text>
          </view>
          <view class="feature-tag">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            <text>优先AI匹配</text>
          </view>
          <view class="feature-tag">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <text>专属客服</text>
          </view>
        </view>
        <button class="btn-upgrade" @tap="onUpgrade">升级享受更多权益</button>
      </view>

      <!-- Bottom Links -->
      <view class="bottom-links">
        <view class="link-item" @tap="onTomorrow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9BA3AF" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <text>明天再来</text>
        </view>
        <view class="link-item" @tap="onUpgrade">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9BA3AF" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <text>了解更多会员权益</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'

const onUpgrade = () => {
  uni.navigateTo({ url: '/pages/membership-center/membership-center' })
}

const onTomorrow = () => {
  uni.navigateBack({ delta: 1 })
}
</script>

<style scoped>
.cr-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

/* Warning */
.warning-area { text-align: center; padding: 40px 0 24px; }
.warning-icon { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg,#FF8C00,#FF6B00); display: flex; align-items: center; justify-content: center; margin: 0 auto 18px; box-shadow: 0 6px 24px rgba(255,140,0,.25); }
.warning-title { display: block; font-size: 21px; font-weight: 700; color: #1A202C; margin-bottom: 8px; }
.warning-desc { display: block; font-size: 14px; color: #6B7685; line-height: 1.6; padding: 0 36px; }

/* Usage Card */
.usage-card { padding: 20px; margin-bottom: 16px; }
.card-title { display: block; font-size: 15px; font-weight: 600; color: #1A202C; margin-bottom: 16px; }
.progress-header { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13px; }
.used { color: #E53E3E; font-weight: 600; }
.total { color: #9BA3AF; }
.progress-bar { height: 10px; background: #F0F2F5; border-radius: 5px; overflow: hidden; }
.progress-bar__fill { height: 100%; width: 100%; background: linear-gradient(90deg,#E53E3E,#FF4D4F); border-radius: 5px; }
.usage-stats { display: flex; gap: 16px; margin-top: 16px; }
.stat-item { flex: 1; background: #F7F9FA; border-radius: 12px; padding: 14px; text-align: center; }
.stat-value { display: block; font-size: 24px; font-weight: 700; margin-bottom: 4px; }
.stat-value.red { color: #E53E3E; }
.stat-value.green { color: var(--campus-primary); }
.stat-label { font-size: 12px; color: #9BA3AF; }

/* Upgrade Card */
.upgrade-card { border-radius: 18px; padding: 24px 20px; position: relative; overflow: hidden; background: linear-gradient(135deg,var(--campus-primary),#068C87); box-shadow: 0 8px 26px rgba(10,186,181,.32); }
.upgrade-card::after { content: ''; position: absolute; bottom: -20px; left: -20px; width: 90px; height: 90px; background: rgba(255,255,255,.06); border-radius: 50%; }
.upgrade-badge { display: inline-flex; align-items: center; gap: 4px; background: rgba(255,255,255,.2); color: #FFF; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 8px; margin-bottom: 14px; }
.upgrade-title { display: block; font-size: 18px; font-weight: 700; color: #FFF; margin-bottom: 6px; }
.price { font-size: 14px; color: rgba(255,255,255,.85); margin-bottom: 14px; }
.price-num { font-size: 28px; font-weight: 800; }
.features { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.feature-tag { display: inline-flex; align-items: center; gap: 4px; background: rgba(255,255,255,.15); color: #FFF; font-size: 12px; font-weight: 500; padding: 6px 12px; border-radius: 8px; }
.btn-upgrade { width: 100%; padding: 14px; background: #FFF; border: none; border-radius: 14px; font-size: 16px; color: var(--campus-primary); font-weight: 700; box-shadow: 0 4px 16px rgba(0,0,0,.1); }

/* Bottom Links */
.bottom-links { display: flex; justify-content: center; gap: 28px; padding: 8px 0 32px; }
.link-item { display: flex; align-items: center; gap: 4px; font-size: 14px; color: #6B7685; }
.link-item svg { width: 16px; height: 16px; flex-shrink: 0; }
</style>
