<template>
  <view class="page-shell set-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="设置" />

    <view class="content">
      <view class="section">
        <view class="section__header">账号安全</view>
        <view class="list-card">
          <view class="list-item" @tap="go('/pages/forget-password/forget-password')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-4 8"/></svg></view>
              <text class="list-item__label">忘记密码 / 密码重置</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="go('/pages/settings-privacy/settings-privacy')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></view>
              <text class="list-item__label">隐私设置</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="toast('账号与安全')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></view>
              <text class="list-item__label">账号与安全</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="toast('绑定管理')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></view>
              <text class="list-item__label">绑定管理</text>
            </view>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">通知</view>
        <view class="list-card">
          <view class="list-item" @tap="go('/pages/message-settings/message-settings')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(245,158,11,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg></view>
              <text class="list-item__label">通知设置</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="go('/pages/settings-notification/settings-notification')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(245,158,11,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></view>
              <text class="list-item__label">推送与声音</text>
            </view>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">通用</view>
        <view class="list-card">
          <view class="list-item">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(34,197,94,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg></view>
              <text class="list-item__label">深色模式</text>
            </view>
            <view class="toggle" :class="{ 'toggle--on': dark }" @tap="dark = !dark"><view class="toggle__knob"></view></view>
          </view>
          <view class="list-item" @tap="toast('语言')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(34,197,94,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg></view>
              <text class="list-item__label">语言</text>
            </view>
            <text class="list-item__value">简体中文</text>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="go('/pages/settings-cache/settings-cache')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(34,197,94,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></view>
              <text class="list-item__label">缓存管理</text>
            </view>
            <text class="list-item__value">167.5MB</text>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="toast('字体大小')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(34,197,94,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg></view>
              <text class="list-item__label">字体大小</text>
            </view>
            <text class="list-item__value">标准</text>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">关于</view>
        <view class="list-card">
          <view class="list-item" @tap="go('/pages/about/about')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(114,46,209,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#722ED1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></view>
              <text class="list-item__label">关于我们</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="go('/pages/terms/terms')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(114,46,209,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#722ED1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></view>
              <text class="list-item__label">用户协议</text>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="list-item" @tap="go('/pages/help-feedback/help-feedback')">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(114,46,209,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#722ED1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1"/><path d="M12 16a1 1 0 001 1h0a1 1 0 001-1v-4a8 8 0 10-16 0v4a1 1 0 001 1h0a1 1 0 001-1"/><path d="M19 16h1a2 2 0 002-2v-4l-3-3"/></svg></view>
              <text class="list-item__label">意见反馈</text>
            </view>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <!-- 重新查看新手引导 -->
      <view class="section">
        <view class="section__header">新手引导</view>
        <view class="list-card">
          <view class="list-item" @tap="resetAllGuides">
            <view class="list-item__left">
              <view class="list-item__icon" style="background:rgba(34,197,94,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></view>
              <text class="list-item__label">重新查看新手引导</text>
            </view>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <view class="logout-btn" @tap="logout">退出登录</view>
      <view class="version">v1.0.0</view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { userStore } from '../../store/user'

const dark = ref(false)

function go (url) {
  uni.navigateTo({ url })
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
function resetAllGuides() {
  const keys = ['guide_shown_home','guide_shown_pool','guide_shown_register_success',
                'guide_shown_register_photo','guide_shown_claim_verify','guide_shown_membership']
  keys.forEach(k => { try { uni.removeStorageSync(k) } catch (e) { console.warn('[settings] op failed:', e) } })
  uni.showToast({ title: '指引已重置，下次进入页面时重新展示', icon: 'none', duration: 2000 })
}

function logout () {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出当前账号吗？',
    confirmColor: '#0ABAB5',
    success: (r) => {
      if (!r.confirm) return
      userStore.logout()
      uni.reLaunch({ url: '/pages/login/login' })
    }
  })
}
</script>

<style scoped>
.set-root { background: var(--campus-bg, #F2F5F7); }

.section { margin: 12px 16px; }
.section__header { padding: 14px 16px 6px; font-size: 13px; color: var(--campus-text-3, #6B7685); font-weight: 500; }
.list-card { background: #FFF; border-radius: 12px; overflow: hidden; }
.list-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); min-height: 48px; }
.list-item:last-child { border-bottom: none; }
.list-item__left { display: flex; align-items: center; gap: 12px; flex: 1; }
.list-item__icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.list-item__icon svg { width: 18px; height: 18px; }
.list-item__label { font-size: 15px; color: var(--campus-text-1, #1A202C); }
.list-item__value { font-size: 14px; color: var(--campus-text-3, #6B7685); margin-right: 4px; }
.arrow { width: 7px; height: 7px; border-right: 2px solid #C4C9D1; border-bottom: 2px solid #C4C9D1; transform: rotate(-45deg); flex-shrink: 0; }

.toggle { width: 48px; height: 28px; border-radius: 14px; background: #E4E8EC; position: relative; flex-shrink: 0; transition: background .2s; }
.toggle--on { background: var(--campus-primary); }
.toggle__knob { position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: #FFF; box-shadow: 0 1px 3px rgba(0, 0, 0, .15); transition: transform .2s; }
.toggle--on .toggle__knob { transform: translateX(20px); }

.logout-btn { margin: 24px 16px; padding: 14px; background: #FFF; border: 1px solid #FF4D4F; border-radius: 12px; text-align: center; font-size: 16px; color: #FF4D4F; font-weight: 500; }
.version { text-align: center; font-size: 12px; color: #C4C9D1; padding: 16px; }
.bottom-space { height: 8px; }
</style>
