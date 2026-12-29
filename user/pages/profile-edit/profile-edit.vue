<template>
  <view class="page-shell pe-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="编辑资料" />

    <view class="content">
      <view class="avatar-section">
        <view class="avatar">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="#FFF"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="#FFF"/></svg>
        </view>
        <view class="avatar-change" @tap="toast('更换头像')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <text class="avatar-change__text">更换头像</text>
        </view>
      </view>

      <view class="form-card">
        <view class="form-row">
          <text class="form-label">昵称</text>
          <input class="form-input" v-model="nickname" placeholder="请输入昵称" maxlength="20" />
        </view>
        <view class="form-row">
          <text class="form-label">手机号</text>
          <text class="form-value form-value--locked">138****6789</text>
        </view>
        <view class="form-row">
          <text class="form-label">学校</text>
          <view class="form-value form-value--locked form-value--row">
            <text>XX大学</text>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          </view>
        </view>
        <view class="form-row form-row--last">
          <text class="form-label">学号</text>
          <view class="form-value form-value--locked form-value--row">
            <text>2024XXXX</text>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          </view>
        </view>
      </view>

      <button class="btn-gradient save-btn" @tap="save">保存</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { userStore } from '../../store/user'

const nickname = ref((userStore.state.userInfo && userStore.state.userInfo.nickname) || '小明')

function save () {
  if (!nickname.value.trim()) {
    uni.showToast({ title: '昵称不能为空', icon: 'none' })
    return
  }
  // 写入全局登录态并持久化到 Storage
  userStore.updateUser({ nickname: nickname.value.trim() })
  uni.showToast({ title: '资料已保存', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 600)
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.pe-root { background: var(--campus-bg, #F2F5F7); }

.avatar-section { text-align: center; margin: 24px 0 32px; }
.avatar { width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--campus-primary), #09A5A1); display: flex; align-items: center; justify-content: center; margin: 0 auto; }
.avatar svg { width: 40px; height: 40px; }
.avatar-change { display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; color: var(--campus-primary); font-size: 14px; font-weight: 500; }

.form-card { margin: 0 16px; background: #FFF; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, .04); }
.form-row { padding: 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.form-row--last { border-bottom: none; }
.form-label { display: block; font-size: 13px; color: var(--campus-text-3, #6B7685); margin-bottom: 8px; }
.form-input { font-size: 15px; color: var(--campus-text-1, #1A202C); padding: 10px 12px; background: #F7F9FA; border-radius: 8px; border: 1px solid var(--hairline, #E4E8EC); width: 100%; box-sizing: border-box; }
.form-value { display: block; font-size: 15px; color: var(--campus-text-3, #9AA3AE); padding: 10px 12px; background: #F0F3F5; border-radius: 8px; }
.form-value--row { display: flex; align-items: center; justify-content: space-between; }

.save-btn { margin: 24px 16px 0; }
.bottom-space { height: 24px; }
</style>
