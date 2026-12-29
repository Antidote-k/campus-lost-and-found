<template>
  <view class="page-shell about-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="关于我们" />

    <view class="content">
      <view class="logo-section">
        <view class="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M11 8v3l2 2"/></svg>
        </view>
        <view class="logo-name">寻物AI</view>
        <view class="logo-version">版本 1.0.0</view>
        <view class="logo-sub">校园智能失物招领平台</view>
      </view>

      <view class="info-card">
        <view class="list-item" @tap="copy('support@xunwu.ai')">
          <view class="list-item__left">
            <view class="list-item__icon" style="background:rgba(10,186,181,.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </view>
            <text class="list-item__label">联系邮箱</text>
          </view>
          <text class="list-item__value">support@xunwu.ai</text>
        </view>
        <view class="list-item" @tap="call('400-888-0000')">
          <view class="list-item__left">
            <view class="list-item__icon" style="background:rgba(10,186,181,.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
            </view>
            <text class="list-item__label">客服电话</text>
          </view>
          <text class="list-item__value">400-888-0000</text>
        </view>
        <view class="list-item" @tap="toast('官网即将上线')">
          <view class="list-item__left">
            <view class="list-item__icon" style="background:rgba(10,186,181,.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
            </view>
            <text class="list-item__label">官方网站</text>
          </view>
          <text class="list-item__value list-item__value--link">xunwu.ai</text>
          <view class="arrow"></view>
        </view>
      </view>

      <button class="update-btn" @tap="toast('已是最新版本')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 01-15 6.7L3 16"/></svg>
        检查更新
      </button>

      <view class="copyright">Copyright &copy; 2026 寻物AI<br>All Rights Reserved</view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
function copy (v) {
  uni.setClipboardData({
    data: v,
    success: () => uni.showToast({ title: '已复制到剪贴板', icon: 'success' }),
    fail: () => uni.showToast({ title: '复制失败', icon: 'none' })
  })
}
function call (v) {
  uni.makePhoneCall({ phoneNumber: v })
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.about-root { background: var(--campus-bg, #F2F5F7); }

.logo-section { text-align: center; padding: 32px 16px 24px; }
.logo { width: 72px; height: 72px; border-radius: 20px; background: linear-gradient(135deg, var(--campus-primary), #09A5A1); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; box-shadow: 0 8px 24px rgba(10, 186, 181, .25); }
.logo svg { width: 36px; height: 36px; }
.logo-name { font-size: 22px; font-weight: 800; color: var(--campus-text-1, #1A202C); margin-bottom: 4px; }
.logo-version { font-size: 13px; color: var(--campus-text-3, #6B7685); margin-bottom: 4px; }
.logo-sub { font-size: 13px; color: var(--campus-primary); }

.info-card { margin: 12px 16px; background: #FFF; border-radius: 12px; overflow: hidden; }
.list-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); min-height: 48px; }
.list-item:last-child { border-bottom: none; }
.list-item__left { display: flex; align-items: center; gap: 12px; flex: 1; }
.list-item__icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.list-item__icon svg { width: 18px; height: 18px; }
.list-item__label { font-size: 15px; color: var(--campus-text-1, #1A202C); }
.list-item__value { font-size: 14px; color: var(--campus-text-3, #6B7685); }
.list-item__value--link { color: var(--campus-primary); }
.arrow { width: 7px; height: 7px; border-right: 2px solid #C4C9D1; border-bottom: 2px solid #C4C9D1; transform: rotate(-45deg); flex-shrink: 0; margin-left: 8px; }

.update-btn { margin: 24px 16px; padding: 14px; background: var(--campus-primary); border: none; border-radius: 12px; text-align: center; font-size: 16px; color: #FFF; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; }
.update-btn::after { border: none; }

.copyright { text-align: center; font-size: 12px; color: #C4C9D1; padding: 8px 16px 32px; line-height: 1.8; }
.bottom-space { height: 8px; }
</style>
