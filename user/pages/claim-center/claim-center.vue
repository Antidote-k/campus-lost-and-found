<template>
  <view class="page-shell cc-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="招领中心" />

    <view class="content">
      <!-- 校园招领点 -->
      <view class="fresh-section-title">
        <text class="fresh-section-title__text">校园招领点</text>
        <text class="fresh-section-title__more" @tap="onAllPoints">全部 3 个</text>
      </view>

      <!-- 地图 -->
      <view class="map-card soft-card">
        <svg class="map-svg" width="100%" height="170" viewBox="0 0 430 170" xmlns="http://www.w3.org/2000/svg">
          <rect width="430" height="170" rx="16" fill="#EEF2F7"/>
          <rect x="40" y="60" width="350" height="8" rx="4" fill="#D1D5DB" opacity="0.6"/>
          <rect x="200" y="20" width="8" height="130" rx="4" fill="#D1D5DB" opacity="0.6"/>
          <rect x="100" y="100" width="230" height="6" rx="3" fill="#D1D5DB" opacity="0.4"/>
          <rect x="60" y="20" width="50" height="30" rx="4" fill="#C7D2FE" opacity="0.5"/>
          <rect x="280" y="20" width="60" height="30" rx="4" fill="#C7D2FE" opacity="0.5"/>
          <rect x="60" y="100" width="40" height="25" rx="4" fill="#C7D2FE" opacity="0.5"/>
          <rect x="300" y="108" width="55" height="25" rx="4" fill="#C7D2FE" opacity="0.5"/>
          <circle cx="120" cy="64" r="8" fill="var(--campus-primary)"/>
          <circle cx="120" cy="64" r="3" fill="#FFF"/>
          <circle cx="260" cy="64" r="8" fill="var(--campus-primary)"/>
          <circle cx="260" cy="64" r="3" fill="#FFF"/>
          <circle cx="200" cy="128" r="8" fill="var(--campus-primary)"/>
          <circle cx="200" cy="128" r="3" fill="#FFF"/>
          <text x="120" y="52" text-anchor="middle" font-size="10" fill="var(--campus-primary)" font-weight="600">学生服务中心</text>
          <text x="260" y="52" text-anchor="middle" font-size="10" fill="var(--campus-primary)" font-weight="600">图书馆一楼</text>
          <text x="200" y="154" text-anchor="middle" font-size="10" fill="var(--campus-primary)" font-weight="600">食堂管理处</text>
        </svg>
      </view>

      <!-- 招领点列表 -->
      <view class="loc-list">
        <view class="loc-card glass-card" v-for="loc in locations" :key="loc.id" @tap="onNav(loc)">
          <view class="loc-main">
            <view class="loc-head">
              <view class="loc-pin">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </view>
              <text class="loc-name">{{ loc.name }}</text>
              <text v-if="loc.recommend" class="tag-rec">推荐</text>
            </view>
            <text class="loc-addr">{{ loc.addr }}</text>
            <text class="loc-hours">{{ loc.hours }}</text>
          </view>
          <view class="loc-nav">
            <text class="loc-nav-text">导航前往</text>
          </view>
        </view>
      </view>

      <!-- 待交接物品 -->
      <view class="fresh-section-title">
        <text class="fresh-section-title__text">待交接物品</text>
        <text class="fresh-section-title__more" @tap="onAllHanding">{{ handing.length }} 件待领</text>
      </view>

      <view class="hand-list">
        <view class="hand-card glass-card" v-for="(it, i) in handing" :key="i" @tap="onItem(it)">
          <view class="hand-thumb" :style="{ background: it.bg }">
            <text class="hand-emoji">{{ it.emoji }}</text>
          </view>
          <view class="hand-info">
            <text class="hand-name">{{ it.name }}</text>
            <text class="hand-code">交接码 {{ it.code }}</text>
          </view>
          <view class="hand-right">
            <text class="hand-time mono" :class="{ urg: it.urgent }">{{ it.remain }}</text>
            <text class="hand-loc">{{ it.loc }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getList } from '../../api/handover'

const locations = [
  { id: 1, name: '学生服务中心', recommend: true, addr: '行政楼1楼大厅东侧', hours: '周一至周五 9:00-17:00', lat: 30.5728, lng: 104.0668 },
  { id: 2, name: '图书馆一楼', recommend: false, addr: '图书馆入口右侧服务台', hours: '每日 8:00-21:00', lat: 30.5715, lng: 104.0683 },
  { id: 3, name: '食堂管理处', recommend: false, addr: '第二食堂二楼管理处', hours: '每日 11:00-13:30, 17:00-19:30', lat: 30.5735, lng: 104.0655 }
]

const handing = ref([])

onLoad(async () => {
  if (!requireLogin()) return
  try {
    const res = await getList()
    handing.value = (res.data || []).map(h => ({
      ...h, emoji: '📦', bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)',
      urgent: h.status === 'pending', remain: relabel(h.status),
      loc: h.place
    }))
  } catch (_) { console.warn('[claim-center] op failed:', _) }
})

function relabel(s) {
  const map = { pending: '待领取', transferring: '交接中', done: '已完成' }
  return map[s] || s
}

const onNav = (loc) => {
  if (!loc) {
    uni.showToast({ title: '招领点信息缺失', icon: 'none' })
    return
  }
  uni.openLocation({
    name: loc.name || '招领点',
    address: loc.addr || '',
    latitude: loc.lat || 30.5,
    longitude: loc.lng || 114.3,
    fail: () => uni.showToast({ title: '打开地图失败', icon: 'none' })
  })
}

const onItem = (it) => {
  // handing 为交接单列表，点击应进入交接追踪（携带交接单 id）
  uni.navigateTo({ url: '/pages/handover-tracking/handover-tracking?id=' + it.id })
}

const onAllPoints = () => uni.showToast({ title: '功能开发中', icon: 'none' })
const onAllHanding = () => uni.navigateTo({ url: '/pages/handover-tracking/handover-tracking' })
</script>

<style scoped>
.cc-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

/* 地图 */
.map-card { padding: 10px; overflow: hidden; }
.map-svg { display: block; border-radius: 12px; }

/* 招领点列表 */
.loc-list { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
.loc-card { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-radius: 16px; }
.loc-main { flex: 1; min-width: 0; }
.loc-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.loc-pin { width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.loc-name { font-size: 15px; font-weight: 600; color: #1A202C; }
.tag-rec { background: rgba(10,186,181,.12); color: var(--campus-primary); font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 8px; }
.loc-addr { display: block; font-size: 13px; color: #6B7685; margin-left: 30px; }
.loc-hours { display: block; font-size: 12px; color: #9AA3AE; margin-left: 30px; margin-top: 2px; }
.loc-nav { flex-shrink: 0; }
.loc-nav-text { display: inline-block; background: var(--grad-primary); color: #FFF; font-size: 13px; font-weight: 600; padding: 8px 14px; border-radius: 10px; box-shadow: 0 6px 14px rgba(10,186,181,.28); }

/* 待交接物品 */
.hand-list { display: flex; flex-direction: column; gap: 10px; }
.hand-card { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 16px; }
.hand-thumb { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hand-emoji { font-size: 26px; line-height: 1; }
.hand-info { flex: 1; min-width: 0; }
.hand-name { display: block; font-size: 15px; font-weight: 600; color: #2D3748; }
.hand-code { display: block; font-size: 12px; color: #9AA3AE; margin-top: 3px; }
.hand-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; flex-shrink: 0; }
.hand-time { font-size: 12px; color: #ECC94B; font-weight: 600; }
.hand-time.urg { color: #EF4444; }
.hand-loc { font-size: 11px; color: #9AA3AE; }
</style>
