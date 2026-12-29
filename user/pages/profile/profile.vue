<template>
  <view class="page-shell profile-root">
    <!-- 氛围光晕 -->
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <view class="content">
      <!-- 头部卡片 -->
      <view class="hero glass-card">
        <view class="hero-top safe-top">
          <view class="avatar">
            <text v-if="userInfo.avatar" class="avatar__img">{{ userInfo.avatar }}</text>
            <text v-else class="avatar__char">{{ avatarChar }}</text>
          </view>
          <view class="hero-info">
            <view class="hero-name-row">
              <text class="hero-name">{{ userInfo.nickname || '同学' }}</text>
              <view v-if="isMember" class="member-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
                <text>会员</text>
              </view>
              <view v-else class="member-badge free-badge">
                <text>免费版</text>
              </view>
            </view>
            <text class="hero-id" v-if="userInfo.username">@{{ userInfo.username }}</text>
            <text class="hero-id" v-else>学号 {{ userInfo.studentId || '未设置' }}</text>
          </view>
          <view class="hero-setting" @tap="toSettings">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7685" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
          </view>
        </view>

        <!-- 统计 -->
        <view class="stats">
          <view class="stat">
            <text class="stat-num mono">{{ stats.registered || 0 }}</text>
            <text class="stat-label">登记物品</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat">
            <text class="stat-num mono">{{ stats.matched || 0 }}</text>
            <text class="stat-label">匹配成功</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat">
            <text class="stat-num mono stat-num--gold">{{ points }}</text>
            <text class="stat-label">积分</text>
          </view>
        </view>
      </view>

      <!-- 菜单分组 -->
      <view class="menu soft-card">
        <view class="menu-item" v-for="(m, i) in menus" :key="i" @tap="onMenu(m)">
          <view class="menu-icon" :style="{ background: m.bg, color: m.color }">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path :d="m.path"/>
            </svg>
          </view>
          <text class="menu-title">{{ m.title }}</text>
          <text v-if="menuTags[m.title]" class="menu-tag" :class="m.tagType">{{ menuTags[m.title] }}</text>
          <svg class="menu-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </view>
      </view>

      <view class="tip">寻物AI · 让丢失的东西，找到回家的路</view>
    </view>

    <upload-fab />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import UploadFab from '../../components/upload-fab.vue'
import { userStore } from '../../store/user'
import { getStats } from '../../api/items'
import { getHistory } from '../../api/upload'

const isMember = computed(() => userStore.isMember.value)
const userInfo = computed(() => userStore.state.userInfo || {})
const stats = ref({ total: 0, registered: 0, matched: 0, monitoring: 0, returned: 0 })
const uploadCount = ref(0)
const points = computed(() => userStore.state.userInfo?.points || 0)
const avatarChar = computed(() => {
  const n = userInfo.value.nickname || userInfo.value.username || 'U'
  return n.charAt(0).toUpperCase()
})

const menuTags = computed(() => ({
  '我的物品': stats.value.registered ? `共${stats.value.registered}件` : '',
  '拾取记录': uploadCount.value ? `共${uploadCount.value}次` : '',
  '会员中心': isMember.value ? '续费' : '开通'
  // '积分商城' 已随菜单注释下线，待后端积分体系搭建后恢复
}))

const menus = [
  { title: '我的物品', tagType: '', bg: 'rgba(10,186,181,.1)', color: '#0ABAB5', path: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
  { title: '拾取记录', tagType: 'tag-neutral', bg: 'rgba(139,92,246,.1)', color: '#8B5CF6', path: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6zM12 2v4M12 18v4M2 10h4M18 10h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83' },
  { title: '匹配记录', tagType: '', bg: 'rgba(10,186,181,.1)', color: '#0ABAB5', path: 'M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z' },
  { title: '会员中心', tagType: 'tag-gold', bg: 'rgba(245,158,11,.1)', color: '#F59E0B', path: 'M6 8a6 6 0 1112 0 6 6 0 01-12 0zM15.477 12.89L17 22l-5-3-5 3 1.523-9.11' },
  // TODO P2: 等级中心与积分商城待后端积分体系搭建后激活
  // { title: '等级中心', tagType: '', bg: 'rgba(59,130,246,.1)', color: '#3B82F6', path: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2' },
  // { title: '积分商城', tagType: 'tag-gold', bg: 'rgba(245,158,11,.1)', color: '#F59E0B', path: 'M2 12a10 10 0 1120 0 10 10 0 01-20 0zM12 6v12M9 9h6M9 15h6' },
  { title: '争议申诉', tagType: '', bg: 'rgba(239,68,68,.1)', color: '#EF4444', path: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M5 7a4 4 0 118 0 4 4 0 01-8 0zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
  { title: '帮助与反馈', tagType: '', bg: 'rgba(10,186,181,.1)', color: '#0ABAB5', path: 'M2 12a10 10 0 1120 0 10 10 0 01-20 0zM9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01' },
  { title: '设置', tagType: '', bg: 'rgba(107,118,133,.1)', color: '#6B7685', path: 'M9 12a3 3 0 116 0 3 3 0 01-6 0zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z' }
]

const ROUTE_MAP = {
  '我的物品': '/pages/my-items/my-items',
  '拾取记录': '/pages/upload-record/upload-record',
  '匹配记录': '/pages/match-records/match-records',
  '会员中心': '/pages/membership-center/membership-center',
  '等级中心': '/pages/level-center/level-center',
  '积分商城': '/pages/points-mall/points-mall',
  '争议申诉': '/pages/dispute/dispute',
  '帮助与反馈': '/pages/help-feedback/help-feedback',
  '设置': '/pages/settings/settings'
}

onShow(async () => {
  // 未登录：跳过请求（避免 console 报错）
  if (!userStore.isLoggedIn.value) {
    stats.value = { total: 0, registered: 0, matched: 0, monitoring: 0, returned: 0 }
    uploadCount.value = 0
    return
  }
  try {
    const [statsRes, uploadRes] = await Promise.all([
      getStats().catch(() => ({ data: { total: 0, registered: 0, matched: 0 } })),
      getHistory().catch(() => ({ data: [] }))
    ])
    stats.value = { ...stats.value, ...statsRes.data }
    uploadCount.value = (uploadRes.data || []).length
  } catch (e) {
    console.error('[profile] onShow failed:', e)
  }
})

const onMenu = (m) => {
  const url = ROUTE_MAP[m.title]
  if (url) uni.navigateTo({ url })
}
const toSettings = () => uni.navigateTo({ url: '/pages/settings/settings' })
</script>

<style scoped>
.profile-root { background: transparent; }
.content { padding: 0 14px calc(env(safe-area-inset-bottom) + 60px); position: relative; z-index: 1; }

/* 头部 */
.hero {
  margin-top: 10px;
  padding: 4px 18px 18px;
  border-radius: 22px;
  background: linear-gradient(135deg, rgba(10,186,181,.14), rgba(255,255,255,.7));
  overflow: hidden;
}
.hero-top {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-top: 8px;
}
.avatar {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 16px rgba(10,186,181,.3);
  flex-shrink: 0;
  color: #FFF;
  font-size: 28px;
  font-weight: 700;
}
.avatar__char { color: #FFF; font-size: 28px; font-weight: 700; }
.avatar__img { font-size: 32px; }
.hero-info { flex: 1; }
.hero-name-row { display: flex; align-items: center; gap: 8px; }
.hero-name { font-size: 21px; font-weight: 700; color: #1A202C; }
.member-badge {
  display: inline-flex; align-items: center; gap: 3px;
  background: linear-gradient(135deg, #F59E0B, #D97706);
  color: #FFF; font-size: 11px; font-weight: 600;
  padding: 2px 8px; border-radius: 10px;
}
.free-badge { background: linear-gradient(135deg, #9AA3AE, #6B7685); }
.hero-id { font-size: 13px; color: #6B7685; }
.hero-setting {
  width: 38px; height: 38px; border-radius: 50%;
  background: rgba(255,255,255,.6);
  display: flex; align-items: center; justify-content: center;
}

/* 统计 */
.stats {
  display: flex; align-items: center;
  margin-top: 18px;
  background: rgba(255,255,255,.55);
  border-radius: 14px; padding: 14px 0;
  backdrop-filter: blur(6px);
}
.stat { flex: 1; text-align: center; }
.stat-num { font-size: 22px; font-weight: 700; color: var(--campus-primary); }
.stat-num--gold { color: #F59E0B; }
.stat-label { display: block; font-size: 12px; color: #6B7685; margin-top: 2px; }
.stat-divider { width: 1px; height: 28px; background: rgba(0,0,0,.06); }

/* 菜单 */
.menu {
  margin-top: 14px;
  border-radius: 16px;
  overflow: hidden;
}
.menu-item {
  display: flex; align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #F0F3F5;
}
.menu-item:last-child { border-bottom: none; }
.menu-icon {
  width: 36px; height: 36px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  margin-right: 12px; flex-shrink: 0;
}
.menu-title { flex: 1; font-size: 15px; color: #1A202C; }
.menu-tag { font-size: 12px; margin-right: 8px; padding: 2px 8px; border-radius: 8px; }
.tag-neutral { color: #6B7685; background: #F0F3F5; }
.tag-red { color: #EF4444; background: rgba(239,68,68,.1); }
.tag-gold { color: #F59E0B; background: rgba(245,158,11,.1); }
.menu-arrow { flex-shrink: 0; }

.tip {
  text-align: center;
  font-size: 12px; color: #9AA3AE;
  margin-top: 22px;
}
</style>
