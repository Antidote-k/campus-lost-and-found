<template>
  <view class="page-shell cv-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="认领验证" />

    <view class="content">
      <!-- Loop Banner -->
      <view class="loop-banner">
        <text class="loop-tag">闭环二</text>
        <text class="loop-text">公共池认领 · 身份验证</text>
      </view>

      <!-- Stepper -->
      <view class="stepper-section">
        <view class="stepper">
          <view class="stepper-track"><view class="stepper-track__fill"></view></view>
          <view class="step" v-for="(s, i) in steps" :key="i" :class="stepCls(i)">
            <view class="step-circle">{{ i + 1 }}</view>
            <text class="step-label">{{ s }}</text>
          </view>
        </view>
      </view>

      <!-- Item Preview -->
      <view class="card soft-card">
        <view class="item-card">
          <view class="item-thumb">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
          </view>
          <view class="item-body">
            <text class="item-name">{{ item.name || '物品' }}</text>
            <view class="item-meta-row">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <text>{{ item.place || '未知地点' }}</text>
            </view>
            <view class="item-meta-row">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <text>{{ item.foundDate || item.time || '未知时间' }}</text>
            </view>
          </view>
        </view>
          <view class="item-tags-row">
            <text class="item-tag" v-for="(t, i) in (item.tags || [])" :key="i">{{ t.text }}</text>
          </view>
      </view>

      <!-- AI Branch -->
      <view class="ai-section" data-guide="cv-ai">
        <view class="ai-section-title">
          <view class="ai-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0 0 8h8a4 4 0 0 0 0-8z"/></svg>
          </view>
          <text>AI 智能判断</text>
        </view>
        <view class="ai-card">
          <view class="ai-card-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </view>
          <view class="ai-card-content">
            <text class="ai-card-label">已匹配到注册物品</text>
            <text class="ai-card-text">系统检测到您已注册同类物品「AirPods Pro」，将优先进行定向匹配</text>
          </view>
        </view>
      </view>

      <GuideTips :steps="guideSteps" storage-key="guide_shown_claim_verify" />
      <!-- Method Selection -->
      <view class="method-section" data-guide="cv-methods">
        <text class="method-title">选择认领方式</text>
        <view class="method-list">
          <view class="method-card" :class="{ recommended: i === 0, selected: i === method }" v-for="(m, i) in methods" :key="i" @tap="method = i">
            <view class="method-radio"><view v-if="i === method" class="method-radio__inner"></view></view>
            <view class="method-body">
              <view class="method-header">
                <text class="method-name">{{ m.name }}</text>
                <text v-if="i === 0" class="method-rec">推荐</text>
              </view>
              <text class="method-desc">{{ m.desc }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Tip -->
      <view class="remaining-section">
        <text class="remaining-text">免费认领 · 今日已认领 <text class="remaining-count mono">{{ quota.used }}/{{ quota.limit }}</text></text>
      </view>
    </view>

    <!-- Bottom Button -->
    <view class="action-bar safe-bottom">
      <button class="btn-gradient btn-start" @tap="onStart">
        <text>开始验证</text>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import GuideTips from '../../components/guide-tips.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/publicPool'
import { getClaimQuota } from '../../api/claim'

const steps = ['填写痕迹', '答题验证', '等待确认']
const methods = [
  { name: '定向匹配验证', desc: '基于您已注册的物品信息进行AI定向匹配，验证速度更快' },
  { name: '自证问卷验证', desc: '手动填写物品痕迹，通过AI生成问卷自证身份' }
]
const method = ref(0)

// 新手指引步骤
const guideSteps = [
{ target: 'cv-ai', title: 'AI核对', content: '系统会自动比对你登记过的物品' },
{ target: 'cv-methods', title: '认领方式', content: '定向匹配更快，问卷自证更稳妥' }
]
const item = ref({})
const id = ref('')
const quota = ref({ limit: 3, used: 0, remaining: 3 })

onLoad((q) => {
  id.value = (q && q.id) || ''
  if (!id.value) return
  getDetail(id.value).then((res) => {
    item.value = (res && res.data) || {}
  })
  getClaimQuota().then((res) => {
    if (res && res.data) quota.value = res.data
  })
})

const stepCls = (i) => (i === 0 ? 'active' : 'future')

const onStart = () => {
  if (quota.value.remaining <= 0) {
    uni.showModal({
      title: '今日认领已达上限',
      content: '为保证公平，每位用户每日最多认领 ' + quota.value.limit + ' 件物品。每日 0 点自动重置。',
      confirmText: '知道了',
      showCancel: false
    })
    return
  }
  uni.navigateTo({ url: '/pages/trace-desc-owner/trace-desc-owner?itemId=' + id.value })
}
</script>

<style scoped>
.cv-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px calc(120px + env(safe-area-inset-bottom)); }

/* Loop Banner */
.loop-banner { display: flex; align-items: center; gap: 8px; margin: 4px 0 4px; padding: 10px 14px; background: rgba(10,186,181,.08); border: 1px solid rgba(10,186,181,.16); border-radius: 12px; }
.loop-tag { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; background: var(--campus-primary); color: #FFF; }
.loop-text { font-size: 13px; color: var(--campus-primary); font-weight: 600; }

/* Stepper */
.stepper-section { padding: 20px 6px 8px; }
.stepper { display: flex; align-items: flex-start; justify-content: space-between; position: relative; }
.stepper-track { position: absolute; top: 16px; left: 44px; right: 44px; height: 2px; background: #E4E8EC; }
.stepper-track__fill { height: 100%; width: 0; background: var(--campus-primary); }
.step { display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative; z-index: 1; }
.step-circle { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; border: 2px solid #E4E8EC; background: #FFF; color: #9AA3AE; }
.step.active .step-circle { background: var(--campus-primary); color: #FFF; border-color: var(--campus-primary); box-shadow: 0 2px 8px rgba(10,186,181,.3); }
.step-label { font-size: 11px; font-weight: 500; }
.step.active .step-label { color: var(--campus-primary); font-weight: 600; }
.step.future .step-label { color: #9AA3AE; }

/* Item Preview */
.card { margin-top: 8px; overflow: hidden; }
.item-card { display: flex; gap: 14px; padding: 14px; }
.item-thumb { width: 72px; height: 72px; border-radius: 10px; background: linear-gradient(135deg,#E8F5F4,#D1EBEA); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.item-body { flex: 1; min-width: 0; }
.item-name { display: block; font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 6px; }
.item-meta-row { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #9AA3AE; margin-top: 3px; }
.item-tags-row { display: flex; gap: 6px; padding: 0 14px 14px; flex-wrap: wrap; }
.item-tag { font-size: 11px; font-weight: 500; padding: 3px 10px; border-radius: 6px; background: rgba(10,186,181,.08); color: var(--campus-primary); }

/* AI Section */
.ai-section { margin-top: 14px; }
.ai-section-title { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: #1A202C; margin-bottom: 10px; }
.ai-icon { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; }
.ai-card { display: flex; gap: 10px; padding: 14px; background: linear-gradient(135deg, rgba(10,186,181,.06), rgba(10,186,181,.1)); border: 1px solid rgba(10,186,181,.18); border-radius: 12px; }
.ai-card-icon { width: 36px; height: 36px; border-radius: 10px; background: rgba(10,186,181,.14); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ai-card-content { flex: 1; min-width: 0; }
.ai-card-label { display: block; font-size: 11px; color: var(--campus-primary); font-weight: 700; margin-bottom: 4px; }
.ai-card-text { display: block; font-size: 13px; color: #6B7685; line-height: 1.55; }

/* Method */
.method-section { margin-top: 16px; }
.method-title { display: block; font-size: 14px; font-weight: 600; color: #1A202C; margin-bottom: 10px; }
.method-list { display: flex; flex-direction: column; gap: 10px; }
.method-card { display: flex; gap: 12px; padding: 14px; background: #FFF; border-radius: 12px; border: 2px solid #E4E8EC; align-items: flex-start; }
.method-card.selected { border-color: var(--campus-primary); background: rgba(10,186,181,.03); }
.method-radio { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #D1D5DB; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
.method-card.selected .method-radio { border-color: var(--campus-primary); background: var(--campus-primary); }
.method-radio__inner { width: 8px; height: 8px; border-radius: 50%; background: #FFF; }
.method-body { flex: 1; min-width: 0; }
.method-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.method-name { font-size: 15px; font-weight: 600; color: #1A202C; }
.method-rec { font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 4px; background: var(--campus-primary); color: #FFF; }
.method-desc { display: block; font-size: 12px; color: #9AA3AE; line-height: 1.5; }

/* Remaining */
.remaining-section { padding: 16px 0 4px; text-align: center; }
.remaining-text { font-size: 12px; color: #9AA3AE; display: inline-flex; align-items: center; gap: 6px; }
.remaining-count { font-weight: 600; color: var(--campus-primary); }

/* Action bar */
.action-bar { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-top: 1px solid var(--glass-border); z-index: 50; }
.btn-start { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 15px; border-radius: 14px; font-size: 16px; }
</style>