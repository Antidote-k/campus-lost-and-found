<template>
  <view class="page-shell dd-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="申诉详情" />

    <view class="content">
      <!-- 头部信息卡 -->
      <view class="soft-card dd-info">
        <view class="dd-info__top">
          <text class="dd-info__no mono">案件编号 #{{ dispute.id }}</text>
          <text :class="['dd-info__badge', 'badge--' + dispute.statusKey]">{{ dispute.status }}</text>
        </view>
        <view class="dd-row"><text class="dd-row__label">物品名称</text><text class="dd-row__value">{{ dispute.title }}</text></view>
        <view class="dd-row"><text class="dd-row__label">申诉理由</text><text class="dd-row__value">{{ dispute.type }}</text></view>
        <view class="dd-row"><text class="dd-row__label">提交时间</text><text class="dd-row__value">{{ dispute.date }}</text></view>
        <view class="dd-row dd-row--last"><text class="dd-row__label">预计处理</text><text class="dd-row__value">1-3个工作日</text></view>
      </view>

      <!-- 处理进度 -->
      <view class="dd-block-title">处理进度</view>
      <view class="soft-card dd-timeline">
        <view v-for="(node, i) in timeline" :key="i" :class="['tl', 'tl--' + node.color]">
          <view class="tl__dot"></view>
          <view class="tl__body">
            <view class="tl__title">{{ node.title }}</view>
            <view class="tl__time">{{ node.time }}</view>
          </view>
        </view>
      </view>

      <!-- 证据材料 -->
      <view class="dd-block-title">证据材料</view>
      <view class="soft-card dd-evidence">
        <view class="dd-evidence__imgs">
          <view class="dd-evidence__img" v-for="n in 2" :key="n">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          </view>
        </view>
        <view class="dd-evidence__tip">共上传 2 张图片</view>
      </view>

      <!-- 官方回复 -->
      <view class="dd-block-title">官方回复</view>
      <view class="soft-card dd-reply">
        <view class="dd-reply__head">
          <view class="dd-reply__avatar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </view>
          <text class="dd-reply__name">平台客服</text>
          <text class="dd-reply__time" v-if="dispute.replyTime">{{ dispute.replyTime }}</text>
        </view>
        <view class="dd-reply__text">{{ dispute.reply || '您好，您的申诉已受理，平台正在核实相关情况，将在1-3个工作日内给出处理结果。如有补充材料请及时上传。' }}</view>
      </view>

      <view class="dd-actions">
        <button class="btn-outline" @tap="revoke">撤销申诉</button>
        <button class="btn-gradient" @tap="supply">补充材料</button>
        <view class="dd-back" @tap="back">返回</view>
      </view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, revoke as revokeApi } from '../../api/dispute'

const dispute = ref({ id: '', status: '处理中', statusKey: 'warning', title: '', type: '', date: '', reply: '', replyTime: '' })
const itemId = ref('')
const disputeId = ref('')
const timeline = ref([])

const STATUS_MAP = {
  processing: { label: '处理中', key: 'warning' },
  resolved: { label: '已解决', key: 'success' },
  rejected: { label: '已驳回', key: 'error' }
}

function fmtDate(ts) {
  const d = new Date(ts)
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function buildTimeline(d) {
  const base = [{ title: '申诉已提交', time: fmtDate(d.createdAt), color: 'primary' }]
  if (d.status === 'processing') {
    base.push({ title: '平台受理', time: '处理中...', color: 'warning' })
    base.push({ title: '等待审核结果', time: '', color: 'neutral' })
  } else if (d.status === 'resolved') {
    base.push({ title: '平台受理', time: '已受理', color: 'warning' })
    base.push({ title: '审核通过 · 已解决', time: '已完成', color: 'success' })
  } else if (d.status === 'rejected') {
    base.push({ title: '平台受理', time: '已受理', color: 'warning' })
    base.push({ title: '审核未通过 · 已驳回', time: '已完成', color: 'error' })
  }
  return base
}

onLoad(async (options) => {
  const id = options && options.id ? options.id : 'd_1'
  disputeId.value = id
  const { data } = await getDetail(id)
  if (data) {
    const s = STATUS_MAP[data.status] || STATUS_MAP.processing
    itemId.value = data.itemId || data.item_id || ''
    dispute.value = {
      id: data.id,
      status: s.label,
      statusKey: s.key,
      title: data.title,
      type: data.type,
      date: fmtDate(data.createdAt),
      reply: data.reply,
      replyTime: data.reply ? fmtDate(data.createdAt + 4 * 3600 * 1000) : ''
    }
    timeline.value = buildTimeline(data)
  }
})

function revoke () {
  uni.showModal({
    title: '撤销申诉',
    content: '确定要撤销本次申诉吗？撤销后将无法恢复。',
    success: (res) => {
      if (!res.confirm) return
      uni.showLoading({ title: '撤销中' })
      revokeApi(dispute.value.id).then(({ code }) => {
        uni.hideLoading()
        if (code !== 0) {
          uni.showToast({ title: '撤销失败，请重试', icon: 'none' })
          return
        }
        uni.showToast({ title: '申诉已撤销', icon: 'success' })
        setTimeout(() => uni.navigateBack(), 900)
      }).catch(() => {
        uni.hideLoading()
        uni.showToast({ title: '网络异常，请重试', icon: 'none' })
      })
    }
  })
}
function supply () {
  uni.navigateTo({ url: `/pages/dispute-submit/dispute-submit?id=${itemId.value}&disputeId=${disputeId.value}&mode=supply` })
}
function back () {
  uni.navigateBack()
}
</script>

<style scoped>
.dd-root { background: var(--grad-fresh, #F2F5F7); }

.dd-info { padding: 18px; margin-bottom: 8px; }
.dd-info__top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.dd-info__no { font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); }
.dd-info__badge { font-size: 12px; font-weight: 600; color: var(--campus-state-warning, #F59E0B); background: var(--campus-state-warning-soft, rgba(245,158,11,.1)); padding: 3px 10px; border-radius: 8px; }
.dd-info__badge.badge--success { color: var(--campus-state-success, #22C55E); background: var(--campus-state-success-soft, rgba(34,197,94,.1)); }
.dd-info__badge.badge--error { color: var(--campus-state-error, #EF4444); background: var(--campus-state-error-soft, rgba(239,68,68,.1)); }
.dd-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--hairline, rgba(10,186,181,.14)); }
.dd-row--last { border-bottom: none; }
.dd-row__label { font-size: 13px; color: var(--campus-muted-foreground, #6B7685); }
.dd-row__value { font-size: 14px; font-weight: 500; color: var(--campus-foreground, #1A202C); }

.dd-block-title { font-size: 14px; font-weight: 600; color: var(--campus-foreground, #1A202C); padding: 18px 4px 10px; }

.dd-timeline { padding: 18px 20px 18px 16px; }
.tl { position: relative; padding-left: 22px; padding-bottom: 18px; border-left: 2px solid var(--campus-neutral-200, #E4E8EC); }
.tl:last-child { padding-bottom: 0; border-left-color: transparent; }
.tl__dot { position: absolute; left: -7px; top: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--campus-neutral-300, #CDD3D9); }
.tl--primary { border-left-color: var(--campus-primary, var(--campus-primary)); }
.tl--primary .tl__dot { background: var(--campus-primary, var(--campus-primary)); }
.tl--warning { border-left-color: var(--campus-state-warning, #F59E0B); }
.tl--warning .tl__dot { background: var(--campus-state-warning, #F59E0B); }
.tl__title { font-size: 14px; font-weight: 600; color: var(--campus-foreground, #1A202C); }
.tl__time { font-size: 12px; color: var(--campus-muted-foreground, #6B7685); margin-top: 2px; }
.tl--neutral .tl__title, .tl--neutral .tl__time { color: var(--campus-neutral-400, #9AA3AE); }

.dd-evidence { padding: 16px; }
.dd-evidence__imgs { display: flex; gap: 10px; }
.dd-evidence__img { width: 72px; height: 72px; border-radius: 10px; background: var(--campus-neutral-50, #F7F9FA); display: flex; align-items: center; justify-content: center; }
.dd-evidence__tip { font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); margin-top: 8px; }

.dd-reply { padding: 16px; border-left: 3px solid var(--campus-primary, var(--campus-primary)); }
.dd-reply__head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.dd-reply__avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--campus-primary-soft, rgba(10,186,181,.1)); display: flex; align-items: center; justify-content: center; }
.dd-reply__name { font-size: 13px; font-weight: 600; color: var(--campus-foreground, #1A202C); }
.dd-reply__time { font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); margin-left: auto; }
.dd-reply__text { font-size: 13px; color: var(--campus-neutral-600, #4A5565); line-height: 1.6; }

.dd-actions { margin-top: 24px; }
.btn-outline { width: 100%; padding: 14px; background: #FFF; color: var(--campus-primary, var(--campus-primary)); border: 1.5px solid var(--campus-primary, var(--campus-primary)); border-radius: var(--radius-md, 12px); font-size: 16px; font-weight: 600; margin-bottom: 12px; }
.btn-outline::after { border: none; }
.btn-gradient { width: 100%; padding: 14px; }
.dd-back { text-align: center; font-size: 14px; color: var(--campus-muted-foreground, #6B7685); padding: 10px; }
.bottom-space { height: 24px; }
</style>
