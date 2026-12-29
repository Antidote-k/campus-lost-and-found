<template>
  <view class="page-shell is-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="物品搜索" />
    <view class="content">
      <!-- 搜索框 -->
      <view class="search-bar">
        <svg class="s-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="s-input" type="text" v-model="keyword" placeholder="搜索物品名称、品牌、特征..." @confirm="doSearch" />
        <view class="s-clear" @tap="clearSearch">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </view>
      </view>

      <!-- 筛选胶囊 -->
      <scroll-view class="chips" scroll-x="true">
        <view v-for="(c, i) in chips" :key="i" class="chip" :class="{ 'chip--on': i === activeChip }" @tap="activeChip = i">
          <svg v-if="i === 0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          {{ c }}
        </view>
      </scroll-view>

      <!-- 结果 -->
      <view v-if="results.length" class="results-hd">
        <text>找到 <text class="rc">{{ results.length }}</text> 个相关结果</text>
        <text>按匹配度排序</text>
      </view>
      <view class="list">
        <view class="card glass-card" v-for="(r, i) in results" :key="i" @tap="onResult(r)">
          <view class="card-thumb" :style="{ background: r.bg }"><text class="card-emoji">{{ r.emoji }}</text></view>
          <view class="card-info">
            <view class="card-name">{{ r.name }}</view>
            <view class="card-brand">{{ r.brand }}</view>
            <view class="card-meta">
              <text class="loc"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>{{ r.place }}</text>
              <text class="time">{{ r.time }}</text>
            </view>
          </view>
          <view v-if="r.score" class="score" :class="r.scoreCls">{{ r.score }}</view>
        </view>
      </view>

      <!-- 空态 -->
      <view v-if="searched && !results.length" class="empty-guide">
        <text class="empty-icon">🔍</text>
        <text class="empty-title">未找到相关物品</text>
        <text class="empty-desc">换个关键词试试，或浏览公共池查看</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'
import { getList } from '../../api/publicPool'

const chips = ['AI匹配', '全部类型', '证件卡类', '电子产品', '书包配件', '其他']
const activeChip = ref(0)
const keyword = ref('')
const results = ref([])
const searched = ref(false)

async function doSearch() {
  if (!keyword.value.trim()) return
  searched.value = true
  try {
    const res = await getList({ keyword: keyword.value.trim() })
    results.value = (res.data || []).map(it => ({
      id: it.id,
      name: it.name || '未知物品',
      brand: [it.brand, it.color].filter(Boolean).join(' | ') || '',
      emoji: it.emoji || '📦',
      bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)',
      place: it.place || '',
      time: it.foundDate || '',
      score: '',
      scoreCls: ''
    }))
  } catch (_) {
    results.value = []
  }
}

function clearSearch() {
  keyword.value = ''
  results.value = []
  searched.value = false
}

const onResult = (r) => uni.navigateTo({ url: '/pages/public-pool-detail/public-pool-detail?id=' + encodeURIComponent(r.id) })
</script>

<style scoped>
.is-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

.search-bar { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 6px 0 16px; background: var(--glass-strong); border: 1px solid var(--glass-border); border-radius: 9999px; backdrop-filter: blur(10px); }
.s-icon { flex-shrink: 0; }
.s-input { flex: 1; border: none; outline: none; background: transparent; font-size: 15px; color: #1A202C; height: 100%; }
.s-input::placeholder { color: #9AA3AE; }
.s-clear { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; flex-shrink: 0; }

.chips { white-space: nowrap; padding: 14px 0 16px; }
.chips::-webkit-scrollbar { display: none; }
.chip { display: inline-flex; align-items: center; gap: 4px; padding: 7px 14px; border-radius: 9999px; font-size: 13px; font-weight: 500; white-space: nowrap; flex-shrink: 0; border: 1px solid var(--campus-border); background: var(--glass-strong); color: #4A5565; margin-right: 8px; }
.chip--on { background: rgba(10,186,181,.12); border-color: rgba(10,186,181,.35); color: var(--campus-primary); }

.results-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 13px; color: #6B7685; }
.rc { font-weight: 700; color: var(--campus-primary); }

.list { display: flex; flex-direction: column; gap: 10px; }
.card { display: flex; gap: 12px; padding: 12px; align-items: center; border-radius: 16px; }
.card-thumb { width: 64px; height: 64px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.card-emoji { font-size: 30px; }
.card-info { flex: 1; min-width: 0; }
.card-name { font-size: 15px; font-weight: 600; color: #2D3748; }
.card-brand { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.card-meta { display: flex; align-items: center; gap: 10px; margin-top: 6px; font-size: 12px; color: #6B7685; }
.loc { display: inline-flex; align-items: center; gap: 3px; }
.score { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 9999px; font-size: 13px; font-weight: 700; flex-shrink: 0; }
.score-high { background: rgba(34,197,94,.1); color: #22C55E; }
.score-mid { background: rgba(245,158,11,.1); color: #F59E0B; }
.score-low { background: #F0F3F5; color: #9AA3AE; }

.empty-guide { display: flex; flex-direction: column; align-items: center; padding: 48px 0 32px; }
.empty-icon { font-size: 40px; margin-bottom: 12px; }
.empty-title { font-size: 16px; font-weight: 600; color: #2D3748; margin-bottom: 6px; }
.empty-desc { font-size: 13px; color: #9AA3AE; }
</style>
