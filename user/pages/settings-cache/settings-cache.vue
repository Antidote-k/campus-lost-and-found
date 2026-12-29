<template>
  <view class="page-shell cache-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="缓存管理" />

    <view class="content">
      <view class="section">
        <view class="cache-item" v-for="(c, i) in items" :key="i">
          <view class="cache-item__left">
            <view class="cache-item__icon" :style="{ background: c.bg }">
              <svg viewBox="0 0 24 24" fill="none" :stroke="c.color" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path :d="c.icon" /></svg>
            </view>
            <view class="cache-item__info">
              <text class="cache-item__name">{{ c.name }}</text>
              <text class="cache-item__desc">{{ c.desc }}</text>
            </view>
          </view>
          <text class="cache-item__size">{{ c.size }}</text>
        </view>
      </view>

      <view class="total-bar">
        <view class="total-bar__left">
          <text class="total-bar__label">已用缓存</text>
          <text class="total-bar__size">167.5<text class="total-bar__unit">MB / 250MB</text></text>
          <view class="progress"><view class="progress__bar"></view></view>
        </view>
      </view>

      <button class="clear-btn" @tap="clear">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FF4D4F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
        清除全部缓存
      </button>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const items = ref([
  { name: '图片缓存', desc: '物品图片、用户头像等', size: '128.5MB', color: '#0ABAB5', bg: 'rgba(10,186,181,.1)', icon: 'M3 3h18v18H3zM3 15l5-5 4 4 3-3 6 6' },
  { name: '数据缓存', desc: '物品信息、匹配记录等', size: '23.2MB', color: '#722ED1', bg: 'rgba(114,46,209,.1)', icon: 'M12 5C5 5 2 12 2 12s3 7 10 7 10-7 10-7-3-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z' },
  { name: '临时文件', desc: '上传临时文件、日志等', size: '15.8MB', color: '#F59E0B', bg: 'rgba(245,158,11,.1)', icon: 'M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9zM13 2v7h7' }
])

function clear () {
  uni.showModal({
    title: '清除缓存',
    content: '确定要清除全部缓存吗？（登录状态将被保留）',
    confirmColor: '#FF4D4F',
    success: (r) => {
      if (!r.confirm) return
      try {
        // 先备份登录态及业务关键数据，再清空缓存，最后恢复
        const token = uni.getStorageSync('token')
        const user = uni.getStorageSync('campus_user')
        const mockDB = uni.getStorageSync('campus_mock_db')
        const claimStat = uni.getStorageSync('claim_stat')
        const onboarded = uni.getStorageSync('campus_onboarded')
        const allKeys = uni.getStorageInfoSync().keys || []
        const guideKeys = allKeys.filter(k => k.startsWith('guide_shown_'))
        const guideValues = {}
        guideKeys.forEach(k => { guideValues[k] = uni.getStorageSync(k) })
        uni.clearStorageSync()
        if (token) uni.setStorageSync('token', token)
        if (user) uni.setStorageSync('campus_user', user)
        if (mockDB) uni.setStorageSync('campus_mock_db', mockDB)
        if (claimStat) uni.setStorageSync('claim_stat', claimStat)
        if (onboarded) uni.setStorageSync('campus_onboarded', onboarded)
        Object.keys(guideValues).forEach(k => { uni.setStorageSync(k, guideValues[k]) })
        items.value.forEach(it => { it.size = '0.0MB' })
        uni.showToast({ title: '缓存已清除', icon: 'success' })
      } catch (e) {
        uni.showToast({ title: '清除失败，请重试', icon: 'none' })
      }
    }
  })
}
</script>

<style scoped>
.cache-root { background: var(--campus-bg, #F2F5F7); }

.section { margin: 12px 16px; background: #FFF; border-radius: 12px; overflow: hidden; }
.cache-item { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.cache-item:last-child { border-bottom: none; }
.cache-item__left { display: flex; align-items: center; gap: 12px; }
.cache-item__icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.cache-item__icon svg { width: 20px; height: 20px; }
.cache-item__info { display: flex; flex-direction: column; gap: 2px; }
.cache-item__name { font-size: 15px; font-weight: 500; color: var(--campus-text-1, #1A202C); }
.cache-item__desc { font-size: 12px; color: var(--campus-text-3, #6B7685); }
.cache-item__size { font-size: 15px; color: var(--campus-text-1, #1A202C); font-weight: 500; }

.total-bar { margin: 12px 16px; background: #FFF; border-radius: 12px; padding: 20px 16px; }
.total-bar__left { display: flex; flex-direction: column; gap: 4px; }
.total-bar__label { font-size: 13px; color: var(--campus-text-3, #6B7685); }
.total-bar__size { font-size: 24px; font-weight: 800; color: var(--campus-text-1, #1A202C); }
.total-bar__unit { font-size: 14px; font-weight: 400; color: var(--campus-text-3, #6B7685); }
.progress { width: 100%; height: 6px; background: #F2F4F6; border-radius: 3px; margin-top: 12px; overflow: hidden; }
.progress__bar { height: 100%; background: linear-gradient(90deg, var(--campus-primary), #09A5A1); border-radius: 3px; width: 67%; }

.clear-btn { margin: 24px 16px; padding: 14px; background: #FFF; border: 1px solid #FF4D4F; border-radius: 12px; text-align: center; font-size: 16px; color: #FF4D4F; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; }
.clear-btn::after { border: none; }
.bottom-space { height: 8px; }
</style>
