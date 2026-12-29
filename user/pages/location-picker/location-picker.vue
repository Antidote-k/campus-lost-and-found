<template>
  <view class="page-shell lp-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="选择地点" />

    <view class="content">
      <view class="search-bar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="search-input" type="text" placeholder="搜索校园地点..." v-model="keyword" />
      </view>

      <view class="map-area">
        <view class="map-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <text>校园地图加载中...</text>
        </view>
        <view class="map-pin">📍</view>
      </view>

      <view class="landmark-list">
        <text class="landmark-label">附近地点</text>
        <view
          class="landmark-item"
          v-for="(l, i) in filtered"
          :key="i"
          :class="{ selected: i === selected }"
          @tap="selected = i"
        >
          <view class="landmark-icon">{{ l.emoji }}</view>
          <view class="landmark-info">
            <text class="landmark-name">{{ l.name }}</text>
            <text class="landmark-distance">{{ l.distance }}</text>
          </view>
          <view class="landmark-check" :class="{ on: i === selected }">
            <svg v-if="i === selected" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-bar safe-bottom">
      <view class="uncertain-row" @tap="uncertain = !uncertain">
        <view class="uncertain-box" :class="{ on: uncertain }">
          <svg v-if="uncertain" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
        <text class="uncertain-label">不确定具体位置</text>
      </view>
      <view class="confirm-btn" @tap="onConfirm">确认选择</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, getCurrentInstance } from 'vue'
import AppHeader from '../../components/app-header.vue'

const keyword = ref('')
const selected = ref(0)
const uncertain = ref(false)

const landmarks = [
  { name: '图书馆一楼大厅', distance: '距你约 50m', emoji: '📚' },
  { name: '第二教学楼A栋', distance: '距你约 120m', emoji: '🏫' },
  { name: '食堂一楼', distance: '距你约 200m', emoji: '🍱' },
  { name: '体育馆入口', distance: '距你约 350m', emoji: '🏟️' },
  { name: '实验楼B栋', distance: '距你约 500m', emoji: '🔬' },
  { name: '学生活动中心', distance: '距你约 600m', emoji: '🎭' },
  { name: '校门口', distance: '距你约 800m', emoji: '🚪' }
]

const filtered = computed(() => {
  const k = keyword.value.trim()
  if (!k) return landmarks
  return landmarks.filter(l => l.name.includes(k))
})

const onConfirm = () => {
  const item = landmarks[selected.value]
  const name = item ? item.name : '未知地点'
  const address = item ? item.name : ''
  const eventChannel = getCurrentInstance()?.proxy?.getOpenerEventChannel?.()
  if (eventChannel) {
    eventChannel.emit('locationSelected', { name, address })
  }
  uni.showToast({ title: '地点已选择', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 600)
}
</script>

<style scoped>
.lp-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 14px calc(120px + env(safe-area-inset-bottom)); }

.search-bar { display: flex; align-items: center; gap: 10px; background: #FFF; border: 1px solid var(--campus-border); border-radius: 12px; padding: 12px 16px; margin-bottom: 12px; }
.search-bar svg { width: 20px; height: 20px; color: #C4C9D1; flex-shrink: 0; }
.search-input { flex: 1; border: none; outline: none; font-size: 15px; color: #1A202C; background: transparent; }
.search-input::placeholder { color: #C4C9D1; }

.map-area { height: 180px; background: #E8ECF0; border-radius: 12px; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; margin-bottom: 14px; }
.map-placeholder { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #C4C9D1; }
.map-placeholder svg { width: 40px; height: 40px; }
.map-placeholder text { font-size: 13px; }
.map-pin { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-100%); font-size: 30px; }

.landmark-list { display: flex; flex-direction: column; }
.landmark-label { font-size: 13px; color: #6B7685; font-weight: 500; padding: 0 4px 8px; }
.landmark-item { display: flex; align-items: center; padding: 14px 16px; background: #FFF; border-radius: 12px; margin-bottom: 8px; gap: 12px; border: 2px solid transparent; }
.landmark-item.selected { border-color: var(--campus-primary); background: rgba(10,186,181,.04); }
.landmark-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(10,186,181,.10); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.landmark-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.landmark-name { font-size: 15px; font-weight: 500; color: #1A202C; }
.landmark-distance { font-size: 12px; color: #6B7685; }
.landmark-check { width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 2px solid var(--campus-border); background: #FFF; }
.landmark-check.on { background: var(--campus-primary); border-color: var(--campus-primary); }
.landmark-check svg { width: 12px; height: 12px; }

.bottom-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); border-top: 1px solid var(--glass-border); backdrop-filter: blur(14px); z-index: 50; }
.uncertain-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.uncertain-box { width: 20px; height: 20px; border-radius: 4px; border: 2px solid var(--campus-border); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.uncertain-box.on { background: var(--campus-primary); border-color: var(--campus-primary); }
.uncertain-box svg { width: 12px; height: 12px; }
.uncertain-label { font-size: 14px; color: #6B7685; }
.confirm-btn { width: 100%; padding: 14px; background: var(--campus-primary); border: none; border-radius: 12px; font-size: 16px; color: #FFF; font-weight: 600; text-align: center; }
</style>
