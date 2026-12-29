<template>
  <view class="page-shell qor-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="自证结果" />

    <view class="content">
      <!-- 验证成功 -->
      <template v-if="passed">
        <view class="match-hero">
          <view class="match-circle">
            <view class="match-circle-inner">
              <text class="match-percent">{{ score }}%</text>
              <text class="match-label-inner">验证结果</text>
            </view>
          </view>
          <text class="match-title">验证成功</text>
          <text class="match-subtitle">恭喜！AI 确认您是该物品的失主</text>
        </view>

        <view class="notify-card">
          <view class="notify-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </view>
          <view class="notify-body">
            <text class="notify-text">拾取人已收到通知</text>
            <text class="notify-desc">对方将在 48 小时内确认交接安排</text>
          </view>
        </view>

        <view class="info-card soft-card">
          <view class="info-row">
            <text class="info-row-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              物品名称
            </text>
            <text class="info-row-value">{{ item.name || "--" }}</text>
          </view>
          <view class="info-row">
            <text class="info-row-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              拾取地点
            </text>
            <text class="info-row-value">{{ item.place || "--" }}</text>
          </view>
          <view class="info-row">
            <text class="info-row-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              拾取时间
            </text>
            <text class="info-row-value">{{ item.time || "--" }}</text>
          </view>
        </view>

        <view class="action-section">
          <button class="btn-gradient act-primary" @tap="goClaim">
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            完成认领
          </button>
          <button class="act-secondary" @tap="contactPicker">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            联系拾取人
          </button>
          <button class="act-ghost" @tap="goHome">返回首页</button>
        </view>
      </template>

      <!-- 验证未通过 -->
      <template v-else>
        <view class="match-hero fail-hero">
          <view class="match-circle fail-circle">
            <view class="match-circle-inner">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-error)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="48" height="48">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <text class="match-label-inner fail-label">验证结果</text>
            </view>
          </view>
          <text class="match-title fail-title">验证未通过</text>
          <text class="match-subtitle">AI 未能确认您是此物品的失主</text>
        </view>

        <view class="fail-hint-card">
          <view class="fail-hint-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-warning)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </view>
          <view class="fail-hint-body">
            <text class="fail-hint-title">可能的原因</text>
            <text class="fail-hint-text">您提供的信息与物品特征匹配度较低。请检查您的描述是否准确，或尝试补充更多细节后重新验证。</text>
          </view>
        </view>

        <view v-if="level" class="level-tag soft-card">
          <text class="level-tag-label">验证等级：</text>
          <text class="level-tag-value">{{ level }}</text>
        </view>

        <view class="action-section fail-actions">
          <button class="btn-gradient act-primary" @tap="reVerify">重新验证</button>
          <button class="act-secondary" @tap="contactSupport">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            联系客服
          </button>
          <button class="act-ghost" @tap="goHome">返回首页</button>
        </view>
      </template>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/publicPool'

const passed = ref(true)
const level = ref('')
const score = ref(0)
const itemId = ref('')
const item = ref({})

onLoad((options) => {
  if (options) {
    passed.value = options.passed !== 'false' && options.passed !== false
    level.value = options.level || ''
    if (options.score) score.value = Number(options.score) || 0
    itemId.value = options.itemId || ''
  }
  if (itemId.value) {
    getDetail(itemId.value).then((res) => {
      item.value = (res && res.data) || {}
    })
  }
})

function goClaim () {
  if (!itemId.value) {
    uni.showToast({ title: '物品信息缺失，请重新发起认领', icon: 'none' })
    return
  }
  uni.navigateTo({ url: '/pages/claim-wait-confirm/claim-wait-confirm?id=' + itemId.value })
}
function contactPicker () {
  uni.navigateTo({ url: '/pages/message-center/message-center' })
}
function goHome () {
  uni.switchTab({ url: '/pages/home/home' })
}
function reVerify () {
  uni.navigateBack()
}
function contactSupport () {
  uni.navigateTo({ url: '/pages/help-feedback/help-feedback' })
}
</script>

<style scoped>
.qor-root { background: var(--campus-bg, #F2F5F7); }
.content { position: relative; z-index: 1; padding: 8px 16px 0; }

/* 匹配英雄区 */
.match-hero { text-align: center; padding: 28px 0 20px; }
.match-circle {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: conic-gradient(var(--campus-state-success) 0deg, var(--campus-state-success) 360deg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 8px 32px var(--campus-state-success-soft);
  animation: match-pop 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.match-circle.fail-circle {
  background: conic-gradient(var(--campus-state-error) 0deg, var(--campus-state-error) 360deg);
  box-shadow: 0 8px 32px var(--campus-state-error-soft, rgba(239,68,68,.15));
}
@keyframes match-pop {
  0% { transform: scale(0.6); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
.match-circle-inner {
  width: 116px;
  height: 116px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.match-percent {
  font-family: var(--campus-font-title);
  font-size: 36px;
  font-weight: 700;
  color: var(--campus-state-success);
  line-height: 1;
}
.match-label-inner { font-size: 12px; color: var(--campus-neutral-400); margin-top: 2px; }
.match-label-inner.fail-label { color: var(--campus-state-error); font-weight: 600; }
.match-title {
  display: block;
  font-family: var(--campus-font-title);
  font-size: 24px;
  font-weight: 700;
  color: var(--campus-foreground);
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}
.match-title.fail-title { color: var(--campus-state-error); }
.match-subtitle { display: block; font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.55; }

/* 失败提示卡片 */
.fail-hint-card {
  background: var(--campus-state-warning-soft, rgba(245,158,11,.1));
  border: 1px solid rgba(245, 158, 11, 0.15);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin: 22px 0;
}
.fail-hint-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.fail-hint-icon svg { width: 22px; height: 22px; }
.fail-hint-body { flex: 1; display: flex; flex-direction: column; }
.fail-hint-title { display: block; font-size: 15px; font-weight: 600; color: var(--campus-state-warning); line-height: 1.45; }
.fail-hint-text { display: block; font-size: 12px; color: var(--campus-neutral-400); margin-top: 4px; line-height: 1.55; }

/* 验证等级标签 */
.level-tag { padding: 16px; margin-bottom: 22px; display: flex; align-items: center; gap: 8px; }
.level-tag-label { font-size: 13px; color: var(--campus-neutral-400); }
.level-tag-value { font-size: 14px; font-weight: 600; color: var(--campus-card-foreground); }

/* 通知卡片 */
.notify-card {
  background: var(--campus-state-success-soft);
  border: 1px solid rgba(34, 197, 94, 0.15);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 22px 0;
}
.notify-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(34, 197, 94, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.notify-icon svg { width: 22px; height: 22px; }
.notify-body { flex: 1; }
.notify-text { display: block; font-size: 15px; font-weight: 600; color: var(--campus-state-success); line-height: 1.45; }
.notify-desc { display: block; font-size: 12px; color: var(--campus-neutral-400); margin-top: 4px; }

/* 信息卡 */
.info-card { padding: 20px; margin-bottom: 22px; }
.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--campus-neutral-100);
}
.info-row:last-child { border-bottom: none; }
.info-row-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--campus-neutral-400);
}
.info-row-label svg { width: 16px; height: 16px; }
.info-row-value { font-size: 14px; font-weight: 600; color: var(--campus-card-foreground); }

/* 按钮 */
.action-section { display: flex; flex-direction: column; gap: 12px; }
.act-primary {
  padding: 15px;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.act-primary svg { width: 20px; height: 20px; }
.act-secondary {
  width: 100%;
  padding: 14px;
  background: transparent;
  color: var(--campus-primary);
  border: 1.5px solid var(--campus-primary);
  border-radius: 16px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.act-secondary:active { background: var(--campus-primary-soft); }
.act-secondary svg { width: 20px; height: 20px; }
.act-ghost {
  width: 100%;
  padding: 13px;
  background: none;
  color: var(--campus-muted-foreground);
  border: none;
  font-size: 15px;
  font-weight: 500;
}
.act-ghost:active { opacity: 0.6; }
.bottom-space { height: 16px; }
</style>
