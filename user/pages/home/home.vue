<template>
  <view class="page-root">

    <!-- 顶部氛围渐变 -->
    <view class="ambient">
      <view class="blob blob-1"></view>
      <view class="blob blob-2"></view>
    </view>

    <!-- 问候头部 -->
    <view class="top-bar safe-top">
      <view class="greeting-wrap">
        <view class="greeting">{{ greeting }}, {{ nickname }}</view>
        <view class="greeting-sub">让每一次失物都能更快回家</view>
      </view>
      <view class="top-right">
        <view class="icon-btn" data-guide="home-bell" @tap="goMessage">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>
          <text v-if="unreadCount" class="bell-dot">{{ unreadCount > 99 ? '99+' : unreadCount }}</text>
        </view>
        <view v-if="isMember" class="vip-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2H22l-6 4.8 2.4 7.2L12 16.4 5.6 21.2 8 14 2 9.2h7.6z"></path></svg>
          会员
        </view>
      </view>
    </view>

    <!-- 主功能区：两个入口卡片 -->
    <view class="hero-cards">
      <view class="hero-card hero-card--register" data-guide="home-register" @tap="goRegister">
        <view class="hero-card__icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="9" y1="15" x2="15" y2="15"></line><line x1="12" y1="12" x2="12" y2="18"></line></svg>
        </view>
        <view class="hero-card__title">登记我的物品</view>
        <view class="hero-card__sub">提前登记，AI 帮你主动寻回</view>
        <view class="hero-card__cta">
          立即登记
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </view>
      </view>

      <view class="hero-card hero-card--pool" data-guide="home-pool" @tap="goPublicPool">
        <view class="hero-card__icon hero-card__icon--mint">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </view>
        <view class="hero-card__title">浏览公共池</view>
        <view class="hero-card__sub">看看有没有你丢的物品</view>
        <view class="hero-card__cta hero-card__cta--mint">
          进入浏览
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </view>
      </view>
    </view>

    <!-- 数据条 -->
    <view class="stats-row">
      <view class="stat-item">
        <text class="stat-num mono">{{ stats.total }}</text>
        <text class="stat-label">登记物品</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num mono">{{ stats.matched }}</text>
        <text class="stat-label">已找回</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-num mono">{{ stats.points }}</text>
        <text class="stat-label">积分</text>
      </view>
    </view>

    <GuideTips :steps="guideSteps" storage-key="guide_shown_home" />

    <!-- 底部品牌 -->
    <view class="brand-footer">
      <text class="brand-footer__line">校园失物招领</text>
      <text class="brand-footer__sub">让每一次失物都能更快回家</text>
    </view>

  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import GuideTips from '../../components/guide-tips.vue'
import { onShow } from '@dcloudio/uni-app'
import { userStore } from '../../store/user'
import { getStats } from '../../api/items'
import { getUnreadCount } from '../../api/message'

const isMember = computed(() => userStore.isMember.value)
const nickname = computed(() => userStore.state.userInfo?.nickname || '同学')
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '深夜好'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const stats = ref({ total: 0, matched: 0, points: 0 })
const unreadCount = ref(0)

async function loadData() {
  // 未登录：跳过请求（避免 console 报错）
  if (!userStore.isLoggedIn.value) {
    stats.value = { total: 0, matched: 0, points: 0 }
    unreadCount.value = 0
    return
  }
  try {
    const [statsRes, unreadRes] = await Promise.all([
      getStats().catch(() => ({ data: { total: 0, matched: 0, points: 0 } })),
      getUnreadCount().catch(() => ({ data: { total: 0 } }))
    ])
    if (statsRes?.data) {
      stats.value = {
        total: statsRes.data.total || 0,
        matched: statsRes.data.matched || 0,
        points: userStore.state.userInfo?.points || statsRes.data.points || 0
      }
    }
    if (unreadRes?.data) unreadCount.value = unreadRes.data.total || 0
  } catch (e) {
    console.error('[home] loadData failed:', e)
  }
}

onShow(() => { loadData() })

// 新手指引步骤
const guideSteps = [
  { target: 'home-register', title: '登记物品', content: '捡到东西？点这里拍照登记' },
  { target: 'home-pool', title: '失物广场', content: '丢了东西？去这里找找看' },
  { target: 'home-bell', title: '消息提醒', content: '有新消息会在这里提醒你' }
]

// 入口跳转
const goRegister = () => uni.navigateTo({ url: '/pages/register-photo-guide/register-photo-guide' })
const goPublicPool = () => uni.switchTab({ url: '/pages/public-pool/public-pool' })
const goMessage = () => uni.switchTab({ url: '/pages/message-center/message-center' })
</script>

<style scoped>
.page-root {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: calc(env(safe-area-inset-bottom) + 60px);
  position: relative;
}

/* 氛围渐变 */
.ambient { position: fixed; top: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; height: 380px; pointer-events: none; z-index: 0; overflow: hidden; }
.blob { position: absolute; border-radius: 50%; filter: blur(50px); opacity: .6; }
.blob-1 { width: 320px; height: 320px; background: radial-gradient(circle, rgba(10,186,181,.35), transparent 70%); top: -120px; right: -80px; }
.blob-2 { width: 260px; height: 260px; background: radial-gradient(circle, rgba(59,130,246,.25), transparent 70%); top: 80px; left: -100px; }

/* 顶部问候 */
.top-bar { position: relative; z-index: 1; padding: 24px 16px 12px; display: flex; align-items: flex-start; justify-content: space-between; }
.greeting-wrap { flex: 1; }
.greeting { font-family: var(--campus-font-title); font-size: 22px; font-weight: 800; color: #1A202C; letter-spacing: -.02em; }
.greeting-sub { font-size: 13px; color: #6B7685; margin-top: 4px; }

.top-right { display: flex; align-items: center; gap: 8px; }
.icon-btn { position: relative; width: 38px; height: 38px; border-radius: 50%; background: var(--glass-strong); border: 1px solid var(--glass-border); display: flex; align-items: center; justify-content: center; color: #4A5565; }
.icon-btn .bell-dot { position: absolute; top: 6px; right: 6px; min-width: 14px; height: 14px; padding: 0 4px; background: #EF4444; color: #FFF; font-size: 10px; font-weight: 700; border-radius: 9999px; display: flex; align-items: center; justify-content: center; }
.vip-badge { display: flex; align-items: center; gap: 3px; padding: 5px 10px; background: linear-gradient(135deg, #F59E0B, #D97706); color: #FFF; font-size: 11px; font-weight: 600; border-radius: 9999px; }

/* 主功能卡片 */
.hero-cards { position: relative; z-index: 1; display: flex; gap: 12px; padding: 12px 16px 0; }
.hero-card { flex: 1; padding: 18px 16px; border-radius: 18px; color: #FFF; position: relative; overflow: hidden; }
.hero-card--register { background: linear-gradient(135deg, var(--campus-primary) 0%, #089A96 100%); }
.hero-card--pool { background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); }
.hero-card__icon { width: 48px; height: 48px; border-radius: 14px; background: rgba(255,255,255,.18); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
.hero-card__icon--mint { background: rgba(255,255,255,.18); }
.hero-card__title { font-size: 17px; font-weight: 800; letter-spacing: -.01em; }
.hero-card__sub { font-size: 12px; opacity: .85; margin-top: 3px; line-height: 1.4; }
.hero-card__cta { margin-top: 14px; display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px; background: rgba(255,255,255,.22); border-radius: 9999px; font-size: 12px; font-weight: 600; backdrop-filter: blur(6px); }

/* 数据条 */
.stats-row { position: relative; z-index: 1; margin: 14px 16px 0; padding: 14px; background: var(--glass-strong); border: 1px solid var(--glass-border); border-radius: 14px; display: flex; align-items: center; backdrop-filter: blur(8px); }
.stat-item { flex: 1; text-align: center; }
.stat-num { display: block; font-family: var(--campus-font-mono); font-size: 22px; font-weight: 800; color: var(--campus-primary); line-height: 1; }
.stat-label { display: block; font-size: 11px; color: #9AA3AE; margin-top: 4px; }
.stat-divider { width: 1px; height: 28px; background: var(--campus-border); }

/* 品牌底部 */
.brand-footer { position: relative; z-index: 1; padding: 30px 16px 20px; text-align: center; }
.brand-footer__line { display: block; font-size: 12px; color: #9AA3AE; letter-spacing: .04em; }
.brand-footer__sub { display: block; font-size: 11px; color: #CDD3D9; margin-top: 4px; }
</style>
