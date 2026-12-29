<template>
  <view class="page-shell cf-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="认领流程" />

    <view class="content">
      <!-- Banner -->
      <view class="banner glass-card">
        <view class="banner-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          闭环二 · 公共池认领
        </view>
        <text class="banner-title">公共池物品认领</text>
        <text class="banner-sub">您正在认领公共池中的物品，请选择认领方式并按步骤完成验证</text>
      </view>

      <!-- Step Indicator -->
      <view class="steps">
        <view class="step-line"><view class="step-line__fill"></view></view>
        <view class="step" v-for="(s, i) in steps" :key="i" :class="{ active: i === 0 }">
          <view class="step-circle">{{ i + 1 }}</view>
          <text class="step-label">{{ s }}</text>
        </view>
      </view>

      <!-- Item Card -->
      <view class="item-card soft-card">
        <view class="item-thumb">{{ item.emoji || '📦' }}</view>
        <view class="item-info">
          <text class="item-name">{{ item.name || '物品' }}</text>
          <view class="item-meta-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <text>{{ item.place || '未知地点' }}</text>
          </view>
          <view class="item-meta-row">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <text>{{ item.foundDate || item.time || '未知时间' }}</text>
          </view>
        </view>
      </view>

      <!-- Claim Mode -->
      <view class="fresh-section-title">
        <text class="fresh-section-title__text">选择认领方式</text>
      </view>
      <view class="mode-list">
        <view class="mode-card" v-for="(m, i) in modes" :key="i" :class="{ selected: i === mode }" @tap="mode = i">
          <view class="mode-tag" :class="{ on: i === mode }">{{ m.tag }}</view>
          <text class="mode-name">{{ m.name }}</text>
          <text class="mode-desc">{{ m.desc }}</text>
          <view class="mode-radio"><view v-if="i === mode" class="mode-radio__inner"></view></view>
        </view>
      </view>
    </view>

    <!-- Bottom CTA -->
    <view class="action-bar safe-bottom">
      <button class="btn-gradient start-btn" @tap="onStart">开始认领</button>
      <view class="tip">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9BA3AF" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        <text>认领将通知拾取人，请确认物品属于您</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/publicPool'

const steps = ['填写认领信息', 'AI身份验证', '交接领取']
const modes = [
  { tag: '推荐', name: '在线认领', desc: '通过AI问卷验证身份后线上认领，足不出户即可完成' },
  { tag: '备选', name: '线下认领', desc: '前往招领中心凭学生证线下认领' }
]
const mode = ref(0)
const item = ref({})
const id = ref('')

onLoad((q) => {
  id.value = (q && q.id) || ''
  if (!id.value) return
  getDetail(id.value).then((res) => {
    item.value = (res && res.data) || {}
  })
})

const onStart = () => {
  if (mode.value === 0) {
    uni.navigateTo({ url: '/pages/claim-verify/claim-verify?id=' + id.value })
  } else {
    uni.navigateTo({ url: '/pages/claim-center/claim-center?id=' + id.value })
  }
}
</script>

<style scoped>
.cf-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px calc(130px + env(safe-area-inset-bottom)); }

/* Banner */
.banner { padding: 18px 20px; position: relative; overflow: hidden; margin-top: 4px; }
.banner::after { content: ''; position: absolute; bottom: -10px; right: 28px; width: 46px; height: 46px; background: rgba(10,186,181,.08); border-radius: 50%; }
.banner-badge { display: inline-flex; align-items: center; gap: 6px; background: var(--grad-primary); color: #FFF; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 20px; margin-bottom: 10px; }
.banner-title { display: block; font-size: 17px; font-weight: 700; color: #1A202C; margin-bottom: 4px; }
.banner-sub { display: block; font-size: 13px; color: #6B7685; line-height: 1.5; }

/* Steps */
.steps { display: flex; align-items: flex-start; position: relative; margin: 22px 8px 4px; }
.step-line { position: absolute; top: 16px; left: calc(16.67% + 14px); right: calc(16.67% + 14px); height: 2px; background: #E4E8EC; }
.step-line__fill { height: 100%; width: 0; background: var(--campus-primary); border-radius: 1px; }
.step { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative; z-index: 1; }
.step-circle { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; border: 2px solid #E4E8EC; background: #FFF; color: #6B7685; }
.step.active .step-circle { border-color: var(--campus-primary); background: var(--campus-primary); color: #FFF; box-shadow: 0 4px 12px rgba(10,186,181,.3); }
.step-label { font-size: 12px; color: #6B7685; line-height: 1.3; text-align: center; }
.step.active .step-label { color: var(--campus-primary); font-weight: 600; }

/* Item Card */
.item-card { display: flex; gap: 14px; padding: 16px; margin-top: 16px; }
.item-thumb { width: 80px; height: 80px; border-radius: 14px; background: linear-gradient(135deg,#E8F5F4,#D1EBEA); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 36px; }
.item-info { flex: 1; min-width: 0; }
.item-name { display: block; font-size: 16px; font-weight: 600; color: #1A202C; margin-bottom: 8px; }
.item-meta-row { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #6B7685; margin-top: 4px; }

/* Mode */
.mode-list { display: flex; flex-direction: column; gap: 12px; }
.mode-card { position: relative; padding: 16px 14px; border-radius: 14px; border: 2px solid #E4E8EC; background: #FFF; transition: all .2s; }
.mode-card.selected { border-color: var(--campus-primary); background: rgba(10,186,181,.04); }
.mode-tag { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; margin-bottom: 8px; background: #F0F2F5; color: #6B7685; }
.mode-tag.on { background: var(--campus-primary); color: #FFF; }
.mode-name { display: block; font-size: 15px; font-weight: 600; color: #1A202C; margin-bottom: 6px; }
.mode-card.selected .mode-name { color: var(--campus-primary); }
.mode-desc { display: block; font-size: 12px; color: #6B7685; line-height: 1.5; }
.mode-radio { position: absolute; top: 16px; right: 14px; width: 22px; height: 22px; border-radius: 50%; border: 2px solid #D1D5DB; display: flex; align-items: center; justify-content: center; }
.mode-card.selected .mode-radio { border-color: var(--campus-primary); background: var(--campus-primary); }
.mode-radio__inner { width: 8px; height: 8px; border-radius: 50%; background: #FFF; }

/* Action bar */
.action-bar { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-top: 1px solid var(--glass-border); z-index: 50; }
.start-btn { width: 100%; padding: 15px; border-radius: 14px; font-size: 16px; }
.tip { display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: 12px; font-size: 12px; color: #9BA3AF; line-height: 1.6; }
.tip svg { width: 14px; height: 14px; flex-shrink: 0; }
</style>
