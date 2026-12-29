<template>
  <view class="page-shell dc-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <!-- 玻璃头部 -->
    <view class="dc-top safe-top">
      <view class="dc-greet">
        <text class="dc-greet-title">发现</text>
        <text class="dc-greet-sub">公共池 · 为你推荐</text>
      </view>
      <view class="dc-search" @tap="goSearch">
        <svg class="dc-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <text class="dc-search-ph">搜索失物、拾取物品、关键词...</text>
      </view>
    </view>

    <!-- 活动 banner -->
    <view class="dc-banner" @tap="toast('活动详情')">
      <view class="dc-banner-left">
        <text class="dc-banner-title">公共待认领池</text>
        <text class="dc-banner-sub">浏览所有拾取物品，发现你的失物</text>
      </view>
      <text class="dc-banner-tag">免费功能</text>
    </view>

    <!-- 分类 chips -->
    <scroll-view class="dc-chips" scroll-x :show-scrollbar="false">
      <view class="dc-chip" :class="{ 'dc-chip--active': i === activeCat }" v-for="(c, i) in categories" :key="i" @tap="activeCat = i">
        <text>{{ c }}</text>
      </view>
    </scroll-view>

    <!-- 推荐物品 -->
    <view class="fresh-section-title">
      <text class="fresh-section-title__text">最近上传</text>
      <text class="fresh-section-title__more" @tap="goPublicPool">查看全部 ›</text>
    </view>

    <view class="dc-grid">
      <view class="dc-card" v-for="(it, i) in items" :key="i" @tap="openItem(it)">
        <view class="dc-card-img" :style="{ background: it.bg }">
          <text class="dc-card-emoji">{{ it.emoji }}</text>
          <text class="dc-card-flag">{{ it.flag }}</text>
        </view>
        <view class="dc-card-body">
          <view class="dc-card-tags">
            <text class="dc-tag">{{ it.tag1 }}</text>
            <text class="dc-tag dc-tag--blue">{{ it.tag2 }}</text>
          </view>
          <view class="dc-card-loc">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <text>{{ it.location }}</text>
          </view>
          <text class="dc-card-time">{{ it.time }}</text>
        </view>
      </view>
    </view>

    <!-- 热门分类 -->
    <view class="fresh-section-title">
      <text class="fresh-section-title__text">热门分类</text>
    </view>
    <view class="dc-hot">
      <view class="dc-hot-item" v-for="(h, i) in hot" :key="i" @tap="onHotCategory(h)">
        <view class="dc-hot-icon" :style="{ background: h.bg, color: h.color }">
          <text class="dc-hot-emoji">{{ h.emoji }}</text>
        </view>
        <text class="dc-hot-label">{{ h.label }}</text>
      </view>
    </view>

    <smart-back />
    <upload-fab />
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import UploadFab from '../../components/upload-fab.vue'
import SmartBack from '../../components/smart-back.vue'
import { onLoad } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getList as getPoolItems } from '../../api/publicPool'

const activeCat = ref(0)
const categories = ['全部', '电子产品', '雨具', '文具', '服饰', '其他', '证件', '钥匙']

const items = ref([])
const hot = [
  { emoji: '📱', label: '手机', bg: 'rgba(10,186,181,.10)', color: '#0ABAB5' },
  { emoji: '💻', label: '电脑', bg: 'rgba(59,130,246,.10)', color: '#3B82F6' },
  { emoji: '🎒', label: '书包', bg: 'rgba(245,158,11,.10)', color: '#F59E0B' },
  { emoji: '🔑', label: '钥匙', bg: 'rgba(239,68,68,.10)', color: '#EF4444' },
  { emoji: '📚', label: '书本', bg: 'rgba(34,197,94,.10)', color: '#22C55E' },
  { emoji: '🪪', label: '证件', bg: 'rgba(139,92,246,.10)', color: '#8B5CF6' },
  { emoji: '👕', label: '服饰', bg: 'rgba(236,72,153,.10)', color: '#EC4899' },
  { emoji: '📦', label: '其他', bg: 'rgba(156,163,175,.10)', color: '#9AA3AE' }
]

const nav = (url) => { if (url) uni.navigateTo({ url }) }
const goPublicPool = () => uni.switchTab({ url: '/pages/public-pool/public-pool' })
const goSearch = () => uni.navigateTo({ url: '/pages/item-search/item-search' })
const toast = (msg) => uni.showToast({ title: msg, icon: 'none' })
const openItem = (it) => nav('/pages/public-pool-detail/public-pool-detail?id=' + it.id)
const onHotCategory = (h) => {
  uni.navigateTo({ url: '/pages/filter-result/filter-result?category=' + encodeURIComponent(h.label) })
}

async function loadItems(category) {
  const params = { sort: '最新上传' }
  if (category && category !== '全部') params.category = category
  const res = await getPoolItems(params)
  items.value = (res.data || []).map(it => ({
    ...it,
    flag: it.uploadStatus === 'matching' ? '拾取' : 'AI识别',
    tag1: it.category,
    tag2: it.brand || it.name
  }))
}

onLoad(async () => {
  if (!requireLogin()) return
  try {
    await loadItems(categories[activeCat.value])
  } catch (_) { console.warn('[discover] op failed:', _) }
})

watch(activeCat, async (catIdx) => {
  const cat = categories[catIdx]
  try {
    await loadItems(cat)
  } catch (_) { console.warn('[discover] op failed:', _) }
})
</script>

<style scoped>
.dc-root {
  box-sizing: border-box;
  min-height: 100vh;
  padding-bottom: calc(env(safe-area-inset-bottom) + 60px);
  position: relative;
}
.dc-top {
  position: relative;
  z-index: 1;
  padding: 20px 20px 12px;
}
.dc-greet { margin-bottom: 12px; }
.dc-greet-title { font-family: var(--campus-font-title); font-size: 24px; font-weight: 700; color: var(--campus-foreground); letter-spacing: -0.02em; }
.dc-greet-sub { display: block; font-size: 13px; color: var(--campus-muted-foreground); margin-top: 2px; }
.dc-search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 10px 14px;
  height: 48px;
}
.dc-search-icon { flex-shrink: 0; color: var(--campus-neutral-400); }
.dc-search-ph { font-size: 14px; color: var(--campus-neutral-400); }

.dc-banner {
  position: relative;
  z-index: 1;
  margin: 0 20px 16px;
  padding: 16px;
  border-radius: 14px;
  background: var(--grad-primary-soft);
  border: 1px solid rgba(10, 186, 181, .14);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dc-banner-title { font-family: var(--campus-font-title); font-size: 17px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 4px; display: block; }
.dc-banner-sub { font-size: 13px; color: var(--campus-muted-foreground); }
.dc-banner-tag {
  font-size: 11px; font-weight: 600;
  padding: 2px 10px; border-radius: 9999px;
  background: var(--campus-state-success-soft); color: var(--campus-state-success);
  flex-shrink: 0;
}

.dc-chips { position: relative; z-index: 1; white-space: nowrap; padding: 0 20px 16px; }
.dc-chip {
  display: inline-flex;
  align-items: center;
  padding: 7px 16px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  margin-right: 8px;
  border: 1px solid var(--campus-border);
  background: var(--campus-card);
  color: var(--campus-muted-foreground);
}
.dc-chip--active {
  background: var(--campus-primary-soft);
  color: var(--campus-primary);
  border-color: rgba(10, 186, 181, .3);
}

.dc-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 20px;
}
.dc-card {
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(10px);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--sh-card);
}
.dc-card-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.dc-card-emoji { font-size: 48px; line-height: 1; }
.dc-card-flag {
  position: absolute;
  top: 8px; left: 8px;
  font-size: 11px; font-weight: 500;
  padding: 2px 8px; border-radius: 8px;
  background: var(--campus-primary-soft); color: var(--campus-primary);
}
.dc-card-body { padding: 10px 12px 12px; }
.dc-card-tags { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; }
.dc-tag {
  font-size: 10px; padding: 2px 6px; border-radius: 6px;
  background: var(--campus-primary-soft); color: var(--campus-primary); font-weight: 500;
}
.dc-tag--blue { background: rgba(59,130,246,.08); color: #3B82F6; }
.dc-card-loc {
  font-size: 11px; color: var(--campus-neutral-400);
  display: flex; align-items: center; gap: 3px; margin-bottom: 4px;
}
.dc-card-time { font-size: 11px; color: var(--campus-neutral-300); }

.dc-hot {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 0 20px 20px;
}
.dc-hot-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 8px;
  background: var(--glass-strong);
  border: 1px solid var(--glass-border);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  box-shadow: var(--sh-card);
}
.dc-hot-icon {
  width: 40px; height: 40px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
}
.dc-hot-emoji { font-size: 22px; line-height: 1; }
.dc-hot-label { font-size: 12px; color: var(--campus-neutral-600); font-weight: 500; text-align: center; }
</style>
