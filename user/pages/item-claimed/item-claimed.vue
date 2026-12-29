<template>
  <view class="page-shell ic-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="物品已领取" />

    <view class="content">
      <!-- Success Hero -->
      <view class="hero">
        <view class="success-mark">
          <view class="confetti c1"></view>
          <view class="confetti c2"></view>
          <view class="confetti c3"></view>
          <view class="confetti c4"></view>
          <view class="confetti c5"></view>
          <view class="confetti c6"></view>
          <view class="confetti c7"></view>
          <view class="confetti c8"></view>
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle class="mark-circle" cx="60" cy="60" r="52" fill="#E6F7F6" stroke="#38B2AC" stroke-width="3"/>
            <path class="mark-check" d="M38 62 L52 76 L82 44" fill="none" stroke="#38B2AC" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </view>
        <text class="hero-title">物品已领取！</text>
        <text class="hero-sub">感谢拾取人的善举，您可以在下方评价本次交接体验</text>
      </view>

      <!-- Item Info -->
      <view class="info-card soft-card">
        <view class="info-top">
          <view class="info-thumb">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><circle cx="17" cy="15" r="1.5" fill="var(--campus-primary)"/></svg>
          </view>
          <view class="info-main">
            <text class="info-name">{{ item.name || '物品' }}</text>
            <text class="info-state">已成功领取</text>
          </view>
          <view class="info-done">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#38B2AC" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            <text>已完成</text>
          </view>
        </view>
        <view class="info-split"></view>
        <view class="info-grid">
          <view class="info-cell">
            <text class="info-label">交接地点</text>
            <text class="info-value">{{ item.place || '—' }}</text>
          </view>
          <view class="info-cell">
            <text class="info-label">交接时间</text>
            <text class="info-value">{{ item.foundDate || item.time || '—' }}</text>
          </view>
        </view>
      </view>

      <!-- Rating -->
      <view class="rating-card soft-card">
        <text class="rating-title">评价拾取人</text>
        <view class="stars">
          <view class="star" v-for="n in 5" :key="n" :class="{ on: n <= rating }" @tap="rating = n">
            <svg width="36" height="36" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" :fill="n <= rating ? '#ECC94B' : 'none'" :stroke="n <= rating ? '#ECC94B' : '#D1D5DB'" stroke-width="1.4"/></svg>
          </view>
        </view>
        <view class="tags">
          <view class="tag" v-for="(t, i) in tags" :key="i" :class="{ on: selected.has(t) }" @tap="toggleTag(t)">
            <svg v-if="selected.has(t)" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            <text>{{ t }}</text>
          </view>
        </view>
      </view>

      <!-- Actions -->
      <view class="actions">
        <button class="btn-gradient act-primary" @tap="onThanks">发送感谢信</button>
        <button class="act-ghost" @tap="onHome">返回首页</button>
      </view>

      <!-- Stats -->
      <view class="stats">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        <text class="stats-text">{{ claimedStatsText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/publicPool'
import { getList as getHandoverList } from '../../api/handover'

const rating = ref(4)
const tags = ['拾金不昧', '态度友好', '响应迅速', '物品完好', '守时守信']
const selected = ref(new Set(['拾金不昧', '态度友好']))
const item = ref({})
const id = ref('')
const handoverId = ref('')
const claimedStatsText = ref('累计找回 0 件物品')

onLoad((q) => {
  const key = (q && q.id) || ''
  if (q && q.handoverId) handoverId.value = q.handoverId
  if (!key) return  // 无参数时保持默认展示
  id.value = (q && q.id) || ''
  getDetail(key).then((res) => {
    item.value = (res && res.data) || {}
  })
  // 加载交接统计
  getHandoverList().then((res) => {
    const doneCount = (res?.data || []).filter(h => h.status === 'done').length
    const total = doneCount > 0 ? doneCount : 1
    claimedStatsText.value = doneCount > 0
      ? '累计找回 ' + total + ' 件物品'
      : '这是你找回的第 1 件物品'
  }).catch(err => console.warn('[item-claimed] req failed:', err))
})

const toggleTag = (t) => {
  const s = new Set(selected.value)
  if (s.has(t)) s.delete(t); else s.add(t)
  selected.value = s
}

const onThanks = () => {
  const name = (item.value && item.value.name) || ''
  let url = '/pages/handover-rating/handover-rating?myRole=owner&partnerRole=finder'
  if (handoverId.value) url += '&id=' + handoverId.value
  if (name) url += '&itemName=' + encodeURIComponent(name)
  uni.navigateTo({ url })
}

const onHome = () => {
  uni.switchTab({ url: '/pages/home/home' })
}
</script>

<style scoped>
.ic-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

/* Hero */
.hero { display: flex; flex-direction: column; align-items: center; padding: 24px 0 28px; }
.success-mark { position: relative; width: 120px; height: 120px; margin-bottom: 22px; }
.mark-circle { transform-origin: 60px 60px; animation: bounce-scale .7s ease-out; }
.mark-check { stroke-dasharray: 50; stroke-dashoffset: 50; animation: checkmark .6s ease-out .5s forwards; }
@keyframes checkmark { 100% { stroke-dashoffset: 0; } }
@keyframes bounce-scale { 0% { transform: scale(.3); opacity: 0; } 50% { transform: scale(1.08); opacity: 1; } 70% { transform: scale(.95); } 100% { transform: scale(1); } }
.confetti { position: absolute; width: 8px; height: 8px; border-radius: 2px; opacity: 0; }
.confetti.c1 { top: 30px; left: 10px; background: var(--campus-primary); animation: confetti-1 1.2s ease-out forwards; }
.confetti.c2 { top: 40px; left: 100px; background: #F56565; animation: confetti-2 1s ease-out .1s forwards; }
.confetti.c3 { top: 15px; left: 55px; background: #ECC94B; animation: confetti-3 1.1s ease-out .2s forwards; }
.confetti.c4 { top: 50px; left: 25px; background: #9F7AEA; border-radius: 50%; animation: confetti-4 1.3s ease-out .15s forwards; }
.confetti.c5 { top: 35px; left: 90px; background: var(--campus-primary); border-radius: 50%; animation: confetti-5 .9s ease-out .25s forwards; }
.confetti.c6 { top: 10px; left: 30px; background: #F56565; border-radius: 50%; animation: confetti-6 1.1s ease-out .3s forwards; }
.confetti.c7 { top: 55px; left: 85px; background: #ECC94B; animation: confetti-7 1s ease-out .35s forwards; }
.confetti.c8 { top: 25px; left: 75px; background: #9F7AEA; border-radius: 50%; animation: confetti-8 1.2s ease-out .2s forwards; }
@keyframes confetti-1 { 100% { opacity: 0; transform: translate(-30px,-60px) rotate(180deg); } }
@keyframes confetti-2 { 100% { opacity: 0; transform: translate(40px,-80px) rotate(-120deg); } }
@keyframes confetti-3 { 100% { opacity: 0; transform: translate(-50px,-40px) rotate(240deg); } }
@keyframes confetti-4 { 100% { opacity: 0; transform: translate(20px,-90px) rotate(-200deg); } }
@keyframes confetti-5 { 100% { opacity: 0; transform: translate(-20px,-70px) rotate(160deg); } }
@keyframes confetti-6 { 100% { opacity: 0; transform: translate(60px,-50px) rotate(90deg); } }
@keyframes confetti-7 { 100% { opacity: 0; transform: translate(-40px,-90px) rotate(-60deg); } }
@keyframes confetti-8 { 100% { opacity: 0; transform: translate(30px,-60px) rotate(300deg); } }
.hero-title { font-size: 24px; font-weight: 700; color: #1A202C; margin-bottom: 8px; }
.hero-sub { font-size: 14px; color: #6B7685; text-align: center; padding: 0 32px; line-height: 1.6; }

/* Item Info */
.info-card { padding: 18px; margin-bottom: 16px; }
.info-top { display: flex; align-items: center; gap: 14px; padding-bottom: 16px; }
.info-thumb { width: 52px; height: 52px; border-radius: 12px; background: #E6F7F6; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.info-main { flex: 1; min-width: 0; }
.info-name { display: block; font-size: 16px; font-weight: 600; color: #1A202C; }
.info-state { display: block; font-size: 13px; color: #6B7685; margin-top: 3px; }
.info-done { display: flex; align-items: center; gap: 4px; background: #E6F7F6; padding: 4px 10px; border-radius: 6px; }
.info-done text { font-size: 12px; font-weight: 600; color: #38B2AC; }
.info-split { height: 1px; background: #E4E8EC; margin-bottom: 16px; }
.info-grid { display: flex; }
.info-cell { flex: 1; text-align: center; }
.info-cell:first-child { border-right: 1px solid #F0F3F5; }
.info-label { display: block; font-size: 12px; color: #6B7685; margin-bottom: 4px; }
.info-value { display: block; font-size: 14px; font-weight: 500; color: #1A202C; }

/* Rating */
.rating-card { padding: 22px 20px; margin-bottom: 18px; }
.rating-title { display: block; font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 16px; text-align: center; }
.stars { display: flex; gap: 8px; justify-content: center; margin-bottom: 18px; }
.star { transition: transform .12s; }
.star:active { transform: scale(.9); }
.tags { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.tag { display: inline-flex; align-items: center; gap: 4px; padding: 8px 14px; background: #FFF; border-radius: 20px; font-size: 13px; color: #6B7685; font-weight: 500; border: 1px solid #E4E8EC; }
.tag.on { background: #E6F7F6; color: var(--campus-primary); border-color: var(--campus-primary); }

/* Actions */
.actions { display: flex; gap: 14px; margin-bottom: 24px; }
.act-primary { flex: 1; padding: 15px; border-radius: 12px; font-size: 15px; font-weight: 600; }
.act-ghost { flex: 1; padding: 15px; background: #FFF; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); border-radius: 12px; font-size: 15px; font-weight: 600; }

/* Stats */
.stats { display: flex; align-items: center; justify-content: center; gap: 6px; }
.stats-text { font-size: 13px; color: #9CA3AF; }
.stats-num { font-size: 15px; font-weight: 700; color: var(--campus-primary); }
</style>
