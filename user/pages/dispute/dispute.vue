<template>
  <view class="page-shell dispute-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="争议申诉" />

    <view class="content">
      <view class="fresh-section-title">
        <text class="fresh-section-title__text">我的申诉</text>
        <text class="fresh-section-title__more">共 {{ disputes.length }} 条</text>
      </view>

      <view
        v-if="disputes.length === 0"
        class="soft-card dispute-empty"
      >
        <text class="dispute-empty__text">暂无申诉记录</text>
        <text class="dispute-empty__sub">遇到归属争议或误判，可提交申诉由平台仲裁</text>
      </view>

      <view
        v-for="item in disputes"
        :key="item.id"
        class="soft-card dispute-card"
        @tap="openDetail(item.id)"
      >
        <view class="dispute-card__top">
          <text class="dispute-card__no mono">案件编号 #{{ item.id }}</text>
          <text :class="['dispute-card__badge', 'badge--' + item.statusKey]">{{ item.status }}</text>
        </view>
        <view class="dispute-card__title">{{ item.title }}</view>
        <view class="dispute-card__reason">申诉理由：{{ item.reason }}</view>
        <view class="dispute-card__foot">
          <view class="dispute-card__date">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <text>{{ item.date }}</text>
          </view>
          <view class="dispute-card__more">
            <text>查看详情</text>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </view>
        </view>
      </view>

      <button class="btn-gradient dispute-cta" @tap="goSubmit">提交新申诉</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { requireLogin } from '../../utils/authGuard'
import { getList } from '../../api/dispute'

// 状态映射：mockDB 的 status 字段 → 中文标签 + 徽标色
const STATUS_MAP = {
  processing: { label: '处理中', key: 'warning' },
  resolved: { label: '已解决', key: 'success' },
  rejected: { label: '已驳回', key: 'error' }
}

const disputes = ref([])

function fmtDate(ts) {
  const d = new Date(ts)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())} 提交`
}

async function load() {
  if (!requireLogin()) {
    uni.redirectTo({ url: '/pages/login/login' })
    return
  }
  const { data } = await getList()
  disputes.value = (data || []).map((d) => {
    const s = STATUS_MAP[d.status] || { label: '处理中', key: 'warning' }
    return {
      id: d.id,
      status: s.label,
      statusKey: s.key,
      title: d.title,
      reason: d.type || '其他',
      date: fmtDate(d.createdAt)
    }
  })
}

function openDetail(id) {
  uni.navigateTo({ url: '/pages/dispute-detail/dispute-detail?id=' + id })
}
function goSubmit() {
  uni.navigateTo({ url: '/pages/dispute-submit/dispute-submit' })
}

onLoad(load)
onShow(load)
</script>

<style scoped>
.dispute-root { background: var(--grad-fresh, #F2F5F7); }

.dispute-empty { padding: 28px 16px; text-align: center; margin-bottom: 12px; }
.dispute-empty__text { display: block; font-size: 15px; font-weight: 600; color: var(--campus-foreground, #1A202C); margin-bottom: 6px; }
.dispute-empty__sub { display: block; font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); line-height: 1.6; }

.dispute-card { padding: 16px; margin-bottom: 12px; }
.dispute-card__top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.dispute-card__no { font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); }
.dispute-card__badge { font-size: 11px; padding: 3px 10px; border-radius: 9999px; font-weight: 600; }
.badge--warning { color: var(--campus-state-warning, #F59E0B); background: var(--campus-state-warning-soft, rgba(245,158,11,.1)); }
.badge--success { color: var(--campus-state-success, #22C55E); background: var(--campus-state-success-soft, rgba(34,197,94,.1)); }
.badge--error { color: var(--campus-state-error, #EF4444); background: var(--campus-state-error-soft, rgba(239,68,68,.1)); }

.dispute-card__title { font-size: 15px; font-weight: 600; color: var(--campus-foreground, #1A202C); margin-bottom: 6px; }
.dispute-card__reason { font-size: 13px; color: var(--campus-muted-foreground, #6B7685); margin-bottom: 10px; }
.dispute-card__foot { display: flex; align-items: center; justify-content: space-between; }
.dispute-card__date { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); }
.dispute-card__more { display: flex; align-items: center; gap: 2px; font-size: 13px; color: var(--campus-primary, var(--campus-primary)); font-weight: 500; }
.dispute-card__more svg { width: 14px; height: 14px; }

.dispute-cta { width: 100%; padding: 14px; margin-top: 20px; }
.bottom-space { height: 24px; }
</style>
