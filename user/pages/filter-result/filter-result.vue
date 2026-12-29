<template>
  <view class="page-shell fr-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="筛选结果" />

    <view class="content">
      <view class="fr-tags">
        <view class="fr-tag" v-for="(t, i) in filters" :key="i">
          <text>{{ t }}</text>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </view>
      </view>

      <view class="fr-bar">
        <text>共 <text class="fr-count">{{ results.length }}</text> 个结果</text>
      </view>

      <view class="fr-list" v-if="results.length">
        <view class="fr-card" v-for="(item, i) in results" :key="i" @tap="openItem(item)">
          <view class="fr-thumb" :style="{ background: item.bg }">
            <text class="fr-emoji">{{ item.emoji }}</text>
          </view>
          <view class="fr-info">
            <text class="fr-name">{{ item.name }}</text>
            <text class="fr-brand">{{ item.brand }}</text>
            <view class="fr-meta">
              <text class="fr-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {{ item.location }}
              </text>
              <text class="fr-time">{{ item.time }}</text>
            </view>
          </view>
          <text class="fr-score" :class="item.scoreClass">{{ item.score }}</text>
        </view>
      </view>

      <view class="fr-empty" v-else>
        <view class="fr-empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </view>
        <text class="fr-empty-title">没有匹配的物品</text>
        <text class="fr-empty-desc">试试调整筛选条件，或浏览公共池全部物品</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getList as getPoolItems } from '../../api/publicPool'

const filters = ref([])
const results = ref([])

onLoad(async (options) => {
  const cat = options.category || ''
  const loc = options.location || ''
  const time = options.time || ''
  filters.value = [cat, loc, time].filter(Boolean)
  try {
    const res = await getPoolItems({ category: cat || '全部', sort: '最新上传' })
    let list = (res.data || []).map(it => ({
      ...it,
      score: '--', scoreClass: 'score-mid'
    }))
    if (loc) list = list.filter(it => it.place && it.place.includes(loc))
    results.value = list
  } catch (_) { console.warn('[filter-result] op failed:', _) }
})

function openItem (item) {
  uni.navigateTo({ url: '/pages/public-pool-detail/public-pool-detail?id=' + item.id })
}
</script>

<style scoped>
.fr-root {
  min-height: 100vh;
  background: var(--grad-fresh);
}
.content {
  position: relative;
  z-index: 1;
  padding: 0 16px 40px;
}
.fr-tags { display: flex; gap: 8px; padding: 16px 0 12px; flex-wrap: wrap; }
.fr-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  background: var(--campus-primary-soft);
  color: var(--campus-primary);
  border: 1px solid rgba(10, 186, 181, .2);
}
.fr-tag svg { width: 14px; height: 14px; }
.fr-bar { display: flex; align-items: center; justify-content: space-between; padding: 8px 4px 14px; }
.fr-bar > text { font-size: 13px; color: var(--campus-muted-foreground); }
.fr-count { font-weight: 600; color: var(--campus-primary); }

.fr-list { display: flex; flex-direction: column; gap: 12px; }
.fr-card {
  display: flex;
  gap: 14px;
  padding: 14px;
  background: var(--campus-card);
  border: 1px solid var(--campus-border);
  border-radius: 16px;
  box-shadow: var(--campus-shadow-xs);
}
.fr-thumb {
  width: 72px; height: 72px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.fr-emoji { font-size: 34px; line-height: 1; }
.fr-info { flex: 1; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
.fr-name { font-size: 15px; font-weight: 600; color: var(--campus-foreground); }
.fr-brand { font-size: 12px; color: var(--campus-neutral-400); margin-top: 3px; }
.fr-meta { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
.fr-location { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--campus-muted-foreground); }
.fr-location svg { width: 14px; height: 14px; flex-shrink: 0; }
.fr-time { font-size: 12px; color: var(--campus-neutral-400); }
.fr-score {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
  align-self: center;
}
.score-high { background: rgba(34, 197, 94, .1); color: #22C55E; }
.score-mid { background: rgba(245, 158, 11, .1); color: #F59E0B; }
.score-low { background: var(--campus-neutral-100); color: var(--campus-neutral-400); }

.fr-empty { text-align: center; padding: 64px 24px; }
.fr-empty-icon {
  width: 72px; height: 72px; border-radius: 50%;
  background: var(--campus-primary-soft);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px;
}
.fr-empty-icon svg { width: 36px; height: 36px; color: var(--campus-primary); }
.fr-empty-title { font-size: 16px; font-weight: 600; color: var(--campus-foreground); }
.fr-empty-desc { font-size: 13px; color: var(--campus-muted-foreground); margin-top: 6px; }
</style>
