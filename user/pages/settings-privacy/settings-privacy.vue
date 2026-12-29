<template>
  <view class="page-shell sp-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="隐私设置" />

    <view class="content">
      <view class="section">
        <view class="section__header">隐私控制</view>
        <view class="list-card">
          <view class="list-item" v-for="(p, i) in controls" :key="i">
            <view class="list-item__body">
              <text class="list-item__label">{{ p.label }}</text>
              <text class="list-item__sub">{{ p.desc }}</text>
            </view>
            <view class="toggle" :class="{ 'toggle--on': p.on }" @tap="p.on = !p.on"><view class="toggle__knob"></view></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">数据管理</view>
        <view class="list-card">
          <view class="action-item" @tap="toast('查看数据量')">
            <view class="action-item__left">
              <view class="action-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0022 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg></view>
              <view class="action-item__text"><text class="list-item__label">查看数据量</text><text class="list-item__sub">查看已存储的个人数据统计</text></view>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="divider"></view>
          <view class="action-item" @tap="confirmDelete">
            <view class="action-item__left">
              <view class="action-item__icon" style="background:rgba(255,77,79,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="#FF4D4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></view>
              <view class="action-item__text"><text class="list-item__label list-item__label--danger">删除我的数据</text><text class="list-item__sub">永久删除所有个人数据，操作不可恢复</text></view>
            </view>
            <view class="arrow"></view>
          </view>
          <view class="divider"></view>
          <view class="action-item" @tap="toast('导出数据')">
            <view class="action-item__left">
              <view class="action-item__icon" style="background:rgba(10,186,181,.1)"><svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></view>
              <view class="action-item__text"><text class="list-item__label">导出数据</text><text class="list-item__sub">将你的数据导出为文件</text></view>
            </view>
            <view class="arrow"></view>
          </view>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { userStore } from '../../store/user'
import { ref } from 'vue'

const controls = ref([
  { label: '允许搜索到我', desc: '其他用户可以通过学号或姓名找到你', on: false },
  { label: '使用匿名头像', desc: '在公开物品中显示默认头像而非真实头像', on: true },
  { label: '仅同校用户可见', desc: '只允许同一学校的用户查看你的信息', on: true }
])

function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
function confirmDelete () {
  uni.showModal({
    title: '删除数据',
    content: '永久删除所有个人数据，操作不可恢复，确定继续吗？',
    confirmColor: '#FF4D4F',
    success: (r) => {
      if (!r.confirm) return
      // Mock：清空本地存储并退出登录（真后端接入后调用删除账户 API）
      // 清除用户相关数据，保留引导状态、应用配置等应用级缓存
      try {
        const keysToRemove = ['user_store', 'messages', 'mockDB_messages', 'items_cache', 'settings']
        keysToRemove.forEach(k => {
          try { uni.removeStorageSync(k) } catch (_) {}
        })
      } catch (e) { console.warn('[settings-privacy] op failed:', e) }
      userStore.logout()
      uni.showToast({ title: '已删除个人数据', icon: 'success' })
      setTimeout(() => uni.reLaunch({ url: '/pages/login/login' }), 900)
    }
  })
}
</script>

<style scoped>
.sp-root { background: var(--campus-bg, #F2F5F7); }

.section { margin: 12px 16px; }
.section__header { padding: 14px 16px 6px; font-size: 13px; color: var(--campus-text-3, #6B7685); font-weight: 500; }

.list-card { background: #FFF; border-radius: 12px; overflow: hidden; }
.list-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); min-height: 48px; }
.list-item:last-child { border-bottom: none; }
.list-item__body { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.list-item__label { font-size: 15px; color: var(--campus-text-1, #1A202C); }
.list-item__label--danger { color: #FF4D4F; }
.list-item__sub { font-size: 12px; color: var(--campus-text-3, #6B7685); }

.toggle { width: 48px; height: 28px; border-radius: 14px; background: #E4E8EC; position: relative; flex-shrink: 0; transition: background .2s; }
.toggle--on { background: var(--campus-primary); }
.toggle__knob { position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: #FFF; box-shadow: 0 1px 3px rgba(0, 0, 0, .15); transition: transform .2s; }
.toggle--on .toggle__knob { transform: translateX(20px); }

.action-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; }
.action-item__left { display: flex; align-items: center; gap: 12px; flex: 1; }
.action-item__icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.action-item__icon svg { width: 18px; height: 18px; }
.action-item__text { display: flex; flex-direction: column; gap: 2px; }
.divider { height: 1px; background: var(--hairline, #F0F3F5); margin: 0 16px; }
.arrow { width: 7px; height: 7px; border-right: 2px solid #C4C9D1; border-bottom: 2px solid #C4C9D1; transform: rotate(-45deg); flex-shrink: 0; margin-left: 8px; }
.bottom-space { height: 12px; }
</style>
