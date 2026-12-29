<template>
  <view class="page-shell ql-root">
    <app-header title="AI 生成中" />
    <view class="ambient ambient--mint"></view>

    <view class="content ql-content">
      <!-- 扫描加载动画 -->
      <view class="scan">
        <view class="scan-ring"></view>
        <view class="scan-ring"></view>
        <view class="scan-ring"></view>
        <view class="scan-beam"></view>
        <view class="scan-center">
          <view class="scan-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </view>
        </view>
      </view>

      <!-- 加载文案 -->
      <view class="ql-text">
        <text class="ql-title">AI 正在生成鉴别问卷…</text>
        <text class="ql-sub">根据物品特征自动生成针对性问题，请稍候</text>
      </view>

      <!-- 进度条 -->
      <view class="ql-progress">
        <view class="ql-progress-bg">
          <view class="ql-progress-fill"></view>
        </view>
        <text class="ql-progress-label">正在分析物品特征 · 预计 10 秒</text>
      </view>

      <!-- 提示卡片 -->
      <view class="ql-tip">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4m0-4h.01" />
        </svg>
        <text>问卷生成后，失主需要回答问题以验证身份，请耐心等待</text>
      </view>

      <!-- 弱化跳过 -->
      <view class="ql-skip" @tap="skip">跳过</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onMounted } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'

const role = ref('owner')
const itemId = ref('')

onLoad((q) => {
  if (q && q.role) role.value = q.role
  if (q && q.itemId) itemId.value = q.itemId
})

onMounted(async () => {
  // 3 秒后自动跳转，模拟 AI 生成完成
  setTimeout(() => {
    skip()
  }, 3000)

  try {
    const { questionEngine } = await import('../../api/questionEngine')
    if (questionEngine && itemId.value) {
      await questionEngine.generateQuestions(itemId.value)
    }
  } catch (_) {
    console.warn('[questionnaire-loading] questionEngine not available')
  }
})

function skip () {
  uni.navigateTo({
    url: `/pages/questionnaire-owner/questionnaire-owner?role=${role.value}&itemId=${itemId.value}`
  })
}
</script>

<style scoped>
.ql-root { background: var(--campus-bg, #F2F5F7); }

.content { position: relative; z-index: 1; }
.ql-content {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  box-sizing: border-box;
}

/* 扫描动画 */
.scan {
  position: relative;
  width: 180px;
  height: 180px;
  margin-bottom: 40px;
}
.scan-ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid var(--campus-primary-muted);
}
.scan-ring:nth-child(1) { inset: 0; }
.scan-ring:nth-child(2) { inset: 20px; }
.scan-ring:nth-child(3) { inset: 40px; border-color: var(--campus-primary-soft); }

.scan-beam {
  position: absolute;
  inset: 10px;
  border-radius: 50%;
  animation: scan-rotate 2s linear infinite;
}
.scan-beam::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 3px;
  height: 50%;
  background: linear-gradient(to bottom, var(--campus-primary), transparent);
  border-radius: 9999px;
}
@keyframes scan-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.scan-center {
  position: absolute;
  inset: 55px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}
.scan-icon {
  width: 70px;
  height: 70px;
  background: var(--campus-primary-soft);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: icon-pulse 2s ease-in-out infinite;
}
@keyframes icon-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}
.scan-icon svg { width: 32px; height: 32px; }

/* 文案 */
.ql-text { text-align: center; margin-bottom: 32px; }
.ql-title {
  display: block;
  font-family: var(--campus-font-title);
  font-size: 20px;
  font-weight: 700;
  color: var(--campus-foreground);
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}
.ql-sub {
  display: block;
  font-size: 14px;
  color: var(--campus-muted-foreground);
  line-height: 1.55;
}

/* 进度条 */
.ql-progress { width: 100%; max-width: 300px; margin-bottom: 16px; }
.ql-progress-bg {
  width: 100%;
  height: 6px;
  background: var(--campus-primary-soft);
  border-radius: 9999px;
  overflow: hidden;
}
.ql-progress-fill {
  width: 65%;
  height: 100%;
  background: var(--grad-primary);
  border-radius: 9999px;
  animation: progress-grow 3s ease-in-out infinite;
}
@keyframes progress-grow {
  0% { width: 40%; }
  50% { width: 70%; }
  100% { width: 40%; }
}
.ql-progress-label {
  display: block;
  text-align: center;
  font-size: 12px;
  color: var(--campus-neutral-400);
  margin-top: 10px;
}

/* 提示 */
.ql-tip {
  width: 100%;
  max-width: 300px;
  background: var(--campus-primary-soft);
  border: 1px solid var(--campus-primary-muted);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.ql-tip svg { width: 16px; height: 16px; flex-shrink: 0; margin-top: 2px; }
.ql-tip text { font-size: 12px; color: var(--campus-muted-foreground); line-height: 1.55; }

/* 跳过 */
.ql-skip {
  margin-top: 28px;
  font-size: 13px;
  color: var(--campus-neutral-400);
  padding: 8px 20px;
}
.ql-skip:active { opacity: 0.6; }
</style>
