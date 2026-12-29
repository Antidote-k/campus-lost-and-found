<template>
  <view class="page-shell mr-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="匹配记录" />

    <view class="content">
      <view class="seg">
        <view class="seg__item" :class="{ active: tab === 'lost' }" @tap="tab = 'lost'">我丢的</view>
        <view class="seg__item" :class="{ active: tab === 'found' }" @tap="tab = 'found'">我捡的</view>
      </view>

      <view class="rec" v-for="(r, i) in records" :key="r.id" @tap="openDetail(r)">
        <view class="rec__thumb">{{ r.emoji }}</view>
        <view class="rec__body">
          <view class="rec__top">
            <text class="rec__name">{{ r.name }}</text>
            <text class="rec__badge" :class="r.c">{{ r.status }}</text>
          </view>
          <text class="rec__meta">{{ r.meta }}</text>
          <view class="rec__score">
            <text class="rec__sk">匹配度</text>
            <view class="rec__bar"><view class="rec__fill" :class="r.c" :style="{ width: r.pct }"></view></view>
            <text class="rec__pct" :class="r.c">{{ r.pct }}</text>
          </view>
        </view>
      </view>

      <!-- 空态引导 -->
      <view v-if="records.length === 0" class="empty-guide">
        <view class="empty-guide__icon">🔍</view>
        <view class="empty-guide__title">暂无匹配记录</view>
        <view class="empty-guide__desc">AI 正在帮你留意，有结果会通知</view>
        <view class="empty-guide__btn" @tap="goMonitor">开启AI监控</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getRecords } from '../../api/match'
import { getHistory } from '../../api/upload'
import { requireLogin } from '../../utils/authGuard'
import { requireMember } from '../../utils/memberGate'

const tab = ref('lost')
const records = ref([])

function loadLost() {
  getRecords().then(({ data }) => { records.value = data || [] })
    .catch(err => console.warn('[match-records] loadLost failed:', err))
}

function loadFound() {
  getHistory().then(({ data }) => {
    records.value = (data || []).map(u => ({
      id: u.id,
      name: u.name || '未知物品',
      emoji: u.emoji || '📦',
      status: u.uploadStatus === 'matched' ? '已匹配' : u.uploadStatus === 'expired' ? '已过期' : '待匹配',
      c: u.uploadStatus === 'matched' ? 'green' : u.uploadStatus === 'expired' ? 'gray' : 'orange',
      meta: u.uploadDate || '',
      pct: u.matchScore ? u.matchScore + '%' : '--',
      score: u.matchScore || 0
    }))
  }).catch(err => console.warn('[match-records] loadFound failed:', err))
}

function loadList() {
  if (tab.value === 'lost') loadLost()
  else loadFound()
}

onLoad(() => {
  if (!requireLogin()) return
  if (!requireMember('/pages/home/home', 'replace')) return
  loadList()
})

watch(tab, () => loadList())

const goMonitor = () => uni.navigateTo({ url: '/pages/ai-monitor/ai-monitor' })

function openDetail(r) {
  uni.navigateTo({ url: '/pages/match-record-detail/match-record-detail?id=' + r.id })
}
</script>

<style scoped>
.mr-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; }

.seg { display: flex; background: var(--campus-card); border-radius: 12px; padding: 4px; margin: 16px 0; box-shadow: var(--sh-soft); }
.seg__item { flex: 1; text-align: center; padding: 10px; font-size: 14px; font-weight: 600; color: #6B7685; border-radius: 8px; }
.seg__item.active { background: var(--grad-primary); color: #fff; }

.rec { display: flex; gap: 12px; background: var(--campus-card); border-radius: 14px; padding: 14px; margin-bottom: 10px; box-shadow: var(--sh-soft); }
.rec__thumb { width: 72px; height: 72px; border-radius: 10px; background: rgba(10,186,181,0.08); display: flex; align-items: center; justify-content: center; font-size: 30px; flex-shrink: 0; }
.rec__body { flex: 1; min-width: 0; }
.rec__top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.rec__name { font-size: 15px; font-weight: 600; color: var(--campus-foreground); }
.rec__badge { font-size: 11px; padding: 2px 8px; border-radius: 6px; flex-shrink: 0; }
.rec__badge.green { color: #22C55E; background: rgba(34,197,94,0.10); }
.rec__badge.orange { color: #F59E0B; background: rgba(245,158,11,0.10); }
.rec__badge.gray { color: #9AA3AE; background: #F0F3F5; }
.rec__meta { display: block; font-size: 13px; color: #6B7685; margin-bottom: 8px; }
.rec__score { display: flex; align-items: center; gap: 8px; }
.rec__sk { font-size: 12px; color: #6B7685; flex-shrink: 0; }
.rec__bar { flex: 1; height: 6px; background: #F0F3F5; border-radius: 3px; overflow: hidden; max-width: 100px; }
.rec__fill { height: 100%; border-radius: 3px; }
.rec__fill.green { background: #22C55E; }
.rec__fill.orange { background: #F59E0B; }
.rec__fill.gray { background: #CDD3D9; }
.rec__pct { font-size: 12px; font-weight: 600; flex-shrink: 0; }
.rec__pct.green { color: #22C55E; }
.rec__pct.orange { color: #F59E0B; }
.rec__pct.gray { color: #9AA3AE; }

/* 空状态引导 */
.empty-guide { display: flex; flex-direction: column; align-items: center; padding: 60px 20px 40px; position: relative; z-index: 1; }
.empty-guide__icon { font-size: 48px; margin-bottom: 16px; }
.empty-guide__title { font-size: 16px; font-weight: 600; color: var(--campus-neutral-700); }
.empty-guide__desc { font-size: 14px; color: var(--campus-neutral-400); margin-top: 8px; text-align: center; }
.empty-guide__btn { margin-top: 24px; padding: 10px 32px; border-radius: 9999px; background: linear-gradient(135deg, #0ABAB5 0%, #16C7C1 100%); color: #FFF; font-size: 14px; font-weight: 600; }
</style>