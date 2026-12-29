<template>
  <view class="page-shell pool-root">
    <view class="ambient ambient--teal"></view>

    <view class="content">
      <!-- 顶部标题栏（返回键由全局 smart-back 提供） -->
      <view class="topbar safe-top">
        <text class="topbar-title">公共待认领池</text>
        <view class="topbar-action" @tap="onFilter">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
          <text>筛选</text>
        </view>
      </view>

      <!-- 筛选胶囊 -->
      <scroll-view class="chips" data-guide="pool-chips" scroll-x="true">
        <view
          v-for="(c, i) in chips"
          :key="i"
          class="chip"
          :class="{ 'chip--active': i === activeChip }"
          @tap="activeChip = i"
        >{{ c }}</view>
      </scroll-view>

      <!-- 排序 -->
      <view class="sorts">
        <view
          v-for="(s, i) in sorts"
          :key="i"
          class="sort"
          :class="{ 'sort--active': i === activeSort }"
          @tap="activeSort = i"
        >{{ s }}</view>
      </view>

      <!-- 物品列表 -->
      <view class="list">
        <view class="card soft-card" v-for="it in items" :key="it.id" :data-guide="items.indexOf(it) === 0 ? 'pool-card' : undefined" @tap="onItem(it)">
          <view class="card-photo" :style="{ background: it.bg }">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" :stroke="it.iconColor" stroke-width="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18.01"/></svg>
          </view>
          <view class="card-info">
            <view class="card-tags">
              <text class="tag" v-for="(t, ti) in it.tags" :key="ti" :class="t.cls">{{ t.text }}</text>
            </view>
            <view class="card-meta">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <text>{{ it.place }}</text>
            </view>
            <view class="card-meta">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <text>{{ it.time }}</text>
            </view>
            <view class="card-foot">
              <view class="card-views">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <text>{{ it.views }} 浏览</text>
              </view>
              <view class="btn-claim" data-guide="pool-claim-btn" @tap.stop="onClaim(it)">这好像是我的</view>
            </view>
          </view>
        </view>
      </view>

      <view class="load-more" @tap="onLoadMore">
        <text class="load-more-btn">加载更多</text>
      </view>
    </view>

    <GuideTips :steps="guideSteps" storage-key="guide_shown_pool" />
    <upload-fab />
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import UploadFab from '../../components/upload-fab.vue'
import GuideTips from '../../components/guide-tips.vue'
import { getList } from '../../api/publicPool'
import { requireLogin } from '../../utils/authGuard'

const chips = ['全部', '电子产品', '雨具', '文具', '服饰', '证件', '钥匙']
const activeChip = ref(0)
const sorts = ['最新上传', '最多浏览', '距离最近']
const activeSort = ref(0)

const items = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = 10

async function load(append = false) {
  if (!requireLogin()) return
  if (!append) page.value = 1
  loading.value = true
  try {
    const res = await getList({
      category: chips[activeChip.value],
      sort: sorts[activeSort.value],
      page: page.value,
      pageSize
    })
    const newItems = (res && res.data) || []
    if (append) {
      items.value = [...items.value, ...newItems]
    } else {
      items.value = newItems
    }
  } catch (e) {
    console.error('[public-pool] load failed:', e)
    if (!append) items.value = []
  } finally {
    loading.value = false
  }
}

// 分类/排序切换时重新拉取
watch([activeChip, activeSort], () => load())
// onShow 首次加载及切回时刷新（不使用 onLoad 避免重复请求）
onShow(() => load())

// 新手指引步骤
const guideSteps = [
  { target: 'pool-chips', title: '分类筛选', content: '滑动切换分类，快速缩小范围' },
  { target: 'pool-card', title: '物品详情', content: '点击卡片查看详情和认领方式' },
  { target: 'pool-claim-btn', title: '发起认领', content: '觉得是你的？点这个发起认领' }
]

const onFilter = () => uni.navigateTo({ url: '/pages/item-filter/item-filter' })
const onItem = (it) => {
  if (!it || !it.id) return
  uni.navigateTo({ url: '/pages/public-pool-detail/public-pool-detail?id=' + it.id })
}
// 分页加载更多
const onLoadMore = () => {
  page.value++
  load(true)
}
const onClaim = (it) => {
  if (!it || !it.id) return
  uni.navigateTo({ url: '/pages/claim-verify/claim-verify?id=' + it.id })
}
</script>

<style scoped>
.pool-root { background: transparent; }
.content { padding: 0 14px calc(env(safe-area-inset-bottom) + 60px); position: relative; z-index: 1; }

.topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 4px 14px;
}
.topbar-title {
  font-size: 22px; font-weight: 700; color: #1A202C; letter-spacing: -0.02em;
}
.topbar-action {
  display: flex; align-items: center; gap: 5px;
  padding: 8px 14px; border-radius: 12px;
  background: rgba(255,255,255,.7); border: 1px solid #E4E8EC;
  color: #4A5565; font-size: 13px; font-weight: 500;
}

/* 筛选胶囊 */
.chips {
  white-space: nowrap; padding: 0 0 12px;
}
.chip {
  display: inline-block; padding: 7px 16px; border-radius: 9999px;
  font-size: 13px; font-weight: 500; margin-right: 8px;
  border: 1px solid #E4E8EC; background: rgba(255,255,255,.7); color: #6B7685;
}
.chip--active {
  background: rgba(10,186,181,.12); color: var(--campus-primary);
  border-color: rgba(10,186,181,.35);
}

/* 排序 */
.sorts {
  display: flex; gap: 6px; padding: 0 0 14px;
}
.sort {
  padding: 6px 14px; border-radius: 8px;
  font-size: 13px; font-weight: 500; color: #6B7685;
}
.sort--active {
  background: #FFFFFF; color: var(--campus-primary);
  box-shadow: 0 1px 3px rgba(0,0,0,.05);
}

/* 列表 */
.list { display: flex; flex-direction: column; gap: 10px; }
.card {
  display: flex; gap: 12px; padding: 14px;
  border-radius: 16px; align-items: flex-start;
}
.card-photo {
  width: 88px; height: 88px; border-radius: 12px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.card-info { flex: 1; min-width: 0; }
.card-tags { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 6px; }
.tag {
  font-size: 11px; font-weight: 500; padding: 2px 8px;
  border-radius: 6px; background: rgba(10,186,181,.08); color: var(--campus-primary);
}
.tag-blue { background: rgba(59,130,246,.08); color: #3B82F6; }
.tag-warn { background: rgba(245,158,11,.08); color: #F59E0B; }
.card-meta {
  font-size: 12px; color: #9AA3AE;
  display: flex; align-items: center; gap: 3px; margin-bottom: 3px;
}
.card-foot {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 8px;
}
.card-views {
  font-size: 11px; color: #CDD3D9;
  display: flex; align-items: center; gap: 3px;
}
.btn-claim {
  display: inline-flex; align-items: center;
  padding: 8px 16px; border-radius: 10px;
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1); color: #FFF;
  font-size: 13px; font-weight: 600;
  box-shadow: 0 4px 12px rgba(10,186,181,.25);
}

.load-more {
  display: flex; align-items: center; justify-content: center;
  padding: 20px 0 8px;
}
.load-more-btn {
  padding: 10px 32px; border-radius: 9999px;
  background: rgba(255,255,255,.7); border: 1px solid #E4E8EC;
  color: #6B7685; font-size: 14px; font-weight: 500;
}
</style>
