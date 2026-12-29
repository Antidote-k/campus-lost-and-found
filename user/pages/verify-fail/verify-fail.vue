<template>
  <view class="page-shell vf-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="验证结果" />

    <view class="content vf-content">
      <view class="vf-shield">
        <svg viewBox="0 0 56 56" fill="none" stroke="#EF4444" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M28 4L10 12v14c0 12 8 20 18 24 10-4 18-12 18-24V12L28 4z" />
          <line x1="20" y1="28" x2="36" y2="28" stroke-width="2.5" />
        </svg>
      </view>

      <view class="vf-title">很遗憾</view>
      <view class="vf-sub">{{ failReason }}</view>

      <!-- 尝试次数 -->
      <view class="soft-card vf-attempt-card">
        <view class="vf-attempt-row">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-warning)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <text v-if="remaining > 0">还剩 <text class="vf-count">{{ remaining }}</text> 次机会</text>
          <text v-else class="vf-frozen-text">验证次数已用完，已通知物主介入处理</text>
        </view>

        <!-- 冷却倒计时 -->
        <view class="vf-cooldown" v-if="cooldownSec > 0 && remaining > 0">
          <text>冷却中 {{ cooldownSec }}s，请稍后重试</text>
        </view>
      </view>

      <!-- 判分数据 -->
      <view class="soft-card vf-stats" v-if="score !== null">
        <view class="vf-stats__head">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>
          <text>验证数据</text>
        </view>
        <view class="vf-stats__grid">
          <view class="vf-stat">
            <text class="vf-stat__num error">{{ distinctiveDetail }}</text>
            <text class="vf-stat__label">独占特征</text>
          </view>
          <view class="vf-stat">
            <text class="vf-stat__num warning">{{ negativeDetail }}</text>
            <text class="vf-stat__label">否定题</text>
          </view>
          <view class="vf-stat">
            <text class="vf-stat__num">--</text>
            <text class="vf-stat__label">总匹配分 {{ scoreDisplay }}</text>
          </view>
        </view>
      </view>

      <view class="vf-suggest">
        <view class="vf-suggest__head">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>
          <text>建议操作</text>
        </view>
        <view class="vf-suggest__item" v-for="(s, i) in suggests" :key="i">
          <view class="vf-suggest__num">{{ i + 1 }}</view>
          <text>{{ s }}</text>
        </view>
      </view>

      <button
        class="btn-gradient vf-btn"
        @tap="retry"
        :disabled="isFrozen || cooldownSec > 0"
      >
        {{ retryButtonText }}
      </button>
      <button class="vf-btn-outline" @tap="contact">联系客服</button>
      <view class="vf-back" @tap="back">返回</view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'

/* URL 参数 */
const itemId = ref('')
const role = ref('picker')
const remaining = ref(0)
const isFrozen = ref(false)
const score = ref(null)
const scoreDisplay = computed(() => score.value !== null ? score.value + '%' : '--')
const distinctiveDetail = ref('--')
const negativeDetail = ref('--')

/* 冷却倒计时 */
const cooldownSec = ref(0)
let cooldownTimer = null

const failReason = computed(() => {
  if (isFrozen.value) {
    return '您的回答与物品信息匹配度不足，且验证次数已用完。已通知物主介入处理。'
  }
  if (remaining.value <= 0) {
    return '您的回答与物品信息匹配度不足，验证次数已用完。'
  }
  return '您的回答与物品信息匹配度不足，暂时无法确认身份。请仔细回忆后重试。'
})

const retryButtonText = computed(() => {
  if (isFrozen.value) return '已冻结'
  if (cooldownSec.value > 0) return `冷却中 ${cooldownSec.value}s`
  if (remaining.value <= 0) return '无可用次数'
  return '重新验证'
})

const suggests = computed(() => {
  const base = [
    '仔细回忆物品的独占特征，而非通用属性',
    '避免猜测，不确定时选择"无法确认"更安全'
  ]
  if (isFrozen.value) {
    return [...base, '已自动通知物主介入，请耐心等待人工处理']
  }
  if (remaining.value <= 0) {
    return [...base, '验证次数已用完，请联系客服或等待物主介入']
  }
  return [...base, '你还有 ' + remaining.value + ' 次重试机会，请认真作答']
})

onLoad((q) => {
  itemId.value = q?.itemId || ''
  role.value = q?.role || 'picker'
  remaining.value = parseInt(q?.remaining) || 0
  isFrozen.value = q?.frozen === 'true' || q?.frozen === true || remaining.value <= 0
  score.value = q?.score !== undefined ? parseInt(q.score) : null

  // 判分详情
  distinctiveDetail.value = q?.distinctive || '--'
  negativeDetail.value = q?.negative || '--'

  // 冷却倒计时 60 秒（仅在未冻结且有剩余次数时）
  if (!isFrozen.value && remaining.value > 0) {
    cooldownSec.value = 60
    cooldownTimer = setInterval(() => {
      if (cooldownSec.value > 0) {
        cooldownSec.value--
      } else {
        clearInterval(cooldownTimer)
        cooldownTimer = null
      }
    }, 1000)
  }
})
onUnload(() => {
  if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null }
})

function retry () {
  if (isFrozen.value || cooldownSec.value > 0 || remaining.value <= 0) return

  // 计算新的 attemptIndex（基于已用次数）
  const maxAttempts = 3
  const attempted = maxAttempts - remaining.value
  const newAttemptIndex = attempted

  let url
  if (role.value === 'owner') {
    url = `/pages/questionnaire-owner/questionnaire-owner?itemId=${itemId.value}&attemptIndex=${newAttemptIndex}`
  } else {
    url = `/pages/questionnaire-picker/questionnaire-picker?itemId=${itemId.value}&attemptIndex=${newAttemptIndex}`
  }
  uni.redirectTo({ url })
}

function contact () {
  uni.navigateTo({ url: '/pages/help-feedback/help-feedback' })
}

function back () {
  uni.navigateBack()
}
</script>

<style scoped>
.vf-root { background: var(--grad-fresh, #F2F5F7); }
.vf-content { display: flex; flex-direction: column; align-items: center; }

.vf-shield { width: 100px; height: 100px; border-radius: 50%; background: var(--campus-state-error-soft, rgba(239,68,68,.08)); display: flex; align-items: center; justify-content: center; margin-bottom: 28px; }
.vf-shield svg { width: 56px; height: 56px; }

.vf-title { font-size: 24px; font-weight: 700; color: var(--campus-foreground, #1A202C); letter-spacing: -0.02em; margin-bottom: 8px; text-align: center; }
.vf-sub { font-size: 14px; color: var(--campus-muted-foreground, #6B7685); text-align: center; line-height: 1.55; margin-bottom: 24px; max-width: 300px; }

/* 尝试次数卡片 */
.vf-attempt-card { width: 100%; padding: 18px 20px; margin-bottom: 20px; }
.vf-attempt-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--campus-card-foreground, #2D3748);
}
.vf-count { color: var(--campus-primary, #4F6EF7); font-size: 20px; font-weight: 700; }
.vf-frozen-text { color: var(--campus-state-error, #EF4444); font-size: 14px; }
.vf-cooldown {
  margin-top: 10px;
  padding: 8px 12px;
  background: var(--campus-state-warning-soft, rgba(245,158,11,.08));
  border-radius: 8px;
  font-size: 13px;
  color: var(--campus-state-warning, #F59E0B);
  text-align: center;
}

/* 判分数据 */
.vf-stats { width: 100%; padding: 20px; margin-bottom: 24px; }
.vf-stats__head { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); margin-bottom: 16px; }
.vf-stats__grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; text-align: center; }
.vf-stat { background: var(--campus-neutral-50, #F7F9FA); border-radius: var(--radius-md, 12px); padding: 14px 8px; }
.vf-stat__num { font-size: 24px; font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
.vf-stat__num.error { color: var(--campus-state-error, #EF4444); }
.vf-stat__num.warning { color: var(--campus-state-warning, #F59E0B); }
.vf-stat__num.success { color: var(--campus-state-success, #22C55E); }
.vf-stat__label { display: block; font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); margin-top: 6px; }

.vf-suggest { width: 100%; background: var(--campus-state-warning-soft, rgba(245,158,11,.06)); border: 1px solid var(--campus-state-warning-soft, rgba(245,158,11,.15)); border-radius: var(--radius-lg, 16px); padding: 20px; margin-bottom: 32px; }
.vf-suggest__head { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: var(--campus-state-warning, #F59E0B); margin-bottom: 12px; }
.vf-suggest__item { display: flex; align-items: flex-start; gap: 10px; font-size: 13px; color: var(--campus-neutral-600, #4A5565); line-height: 1.5; margin-bottom: 10px; }
.vf-suggest__item:last-child { margin-bottom: 0; }
.vf-suggest__num { width: 22px; height: 22px; border-radius: 50%; background: var(--campus-state-warning-soft, rgba(245,158,11,.12)); color: var(--campus-state-warning, #F59E0B); font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

.vf-btn { width: 100%; padding: 14px; margin-bottom: 12px; }
.vf-btn-outline { width: 100%; padding: 13px; background: transparent; color: var(--campus-muted-foreground, #6B7685); border: 1.5px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-lg, 16px); font-size: 15px; font-weight: 500; }
.vf-back { text-align: center; font-size: 14px; color: var(--campus-muted-foreground, #6B7685); padding: 14px; }
.bottom-space { height: 16px; }
</style>
