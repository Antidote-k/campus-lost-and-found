<template>
  <view class="page-shell qr-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="问卷结果" />

    <view class="content">
      <!-- 评分 -->
      <view class="score-section">
        <view class="score-circle" :style="circleStyle">
          <view class="score-circle-inner">
            <text class="score-value">{{ score }}%</text>
            <text class="score-unit">匹配度</text>
          </view>
        </view>
        <text class="score-label">物品特征验证评分</text>
      </view>

      <view class="score-progress">
        <view class="score-progress-fill" :style="{ width: score + '%' }"></view>
      </view>

      <!-- 闭环二横幅 -->
      <view class="loop-banner">
        <view class="loop-badge">闭环二 · 公共池认领</view>
        <text class="loop-text">AI已根据您的回答生成物品特征验证报告</text>
      </view>

      <!-- 徽标 -->
      <view class="match-badge">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
          <path d="M22 4L12 14.01l-3-3" />
        </svg>
        <text class="match-badge-text">验证报告已生成</text>
      </view>

      <!-- 答题详情 -->
      <view class="breakdown-card soft-card">
        <view class="breakdown-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
          <text>答题详情</text>
        </view>

        <view class="breakdown-list">
          <view class="breakdown-item" v-for="item in breakdown" :key="item.no">
            <view class="breakdown-num" :class="item.state">{{ item.no }}</view>
            <text class="breakdown-question">{{ item.q }}</text>
            <text class="breakdown-status" :class="item.state">{{ item.a }}</text>
          </view>
        </view>
      </view>

      <text class="qr-sub">您的回答已提交，等待失主完成身份验证</text>

      <!-- 操作按钮 -->
      <view class="actions">
        <button class="btn-gradient qr-primary" @tap="viewMatch">查看匹配记录</button>
        <button class="qr-outline" @tap="waitOwner">等待失主确认</button>
        <button class="qr-ghost" @tap="goBack">返回</button>
      </view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const score = ref(87)
const passed = ref(true)
const itemId = ref('')

const circleStyle = computed(() => {
  const deg = Math.round((score.value / 100) * 360)
  return {
    background: `conic-gradient(var(--campus-primary) 0deg, var(--campus-primary) ${deg}deg, var(--campus-primary-soft) ${deg}deg)`
  }
})

const breakdown = ref([
  { no: 1, q: '物品发现地点是否一致？', a: '一致', state: 'correct' },
  { no: 2, q: '物品颜色是否正确？', a: '正确', state: 'correct' },
  { no: 3, q: '物品外观特征描述？', a: '正确', state: 'correct' },
  { no: 4, q: '发现时间是否在范围内？', a: '接近', state: 'partial' },
  { no: 5, q: '物品品牌/型号信息？', a: '不符', state: 'wrong' }
])

onLoad((options) => {
  if (options && options.score) score.value = Number(options.score) || 87
  if (options && options.passed !== undefined) passed.value = options.passed === 'true'
  if (options && options.itemId) itemId.value = options.itemId
})

function viewMatch () {
  uni.navigateTo({ url: '/pages/match-detail/match-detail' + (itemId.value ? '?id=' + itemId.value : '') })
}
function waitOwner () {
  uni.showToast({ title: '已提交，等待失主确认', icon: 'success' })
  setTimeout(() => {
    uni.navigateBack()
  }, 1000)
}
function goBack () {
  uni.navigateBack()
}
</script>

<style scoped>
.qr-root { background: var(--campus-bg, #F2F5F7); }
.content { position: relative; z-index: 1; padding: 8px 16px 0; }

/* 评分 */
.score-section { text-align: center; padding: 24px 0 20px; }
.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: conic-gradient(var(--campus-primary) 0deg, var(--campus-primary) 313deg, var(--campus-primary-soft) 313deg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}
.score-circle-inner {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.score-value {
  font-family: var(--campus-font-title);
  font-size: 32px;
  font-weight: 700;
  color: var(--campus-primary);
  letter-spacing: -0.02em;
  line-height: 1;
}
.score-unit { font-size: 13px; color: var(--campus-neutral-400); margin-top: 2px; }
.score-label { display: block; font-size: 14px; color: var(--campus-muted-foreground); margin-top: 12px; }

/* 进度条 */
.score-progress {
  width: 100%;
  height: 8px;
  background: var(--campus-primary-soft);
  border-radius: 9999px;
  overflow: hidden;
  margin-bottom: 22px;
}
.score-progress-fill {
  width: 87%;
  height: 100%;
  background: linear-gradient(90deg, var(--campus-primary), var(--campus-state-success));
  border-radius: 9999px;
}

/* 横幅 */
.loop-banner {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: var(--campus-primary-soft);
  border: 1px solid var(--campus-primary-muted);
  border-radius: 12px;
}
.loop-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: var(--campus-primary);
  background: var(--campus-primary-muted);
  padding: 2px 8px;
  border-radius: 6px;
  margin-bottom: 6px;
}
.loop-text { display: block; font-size: 13px; color: var(--campus-muted-foreground); line-height: 1.5; }

/* 徽标 */
.match-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: var(--campus-state-success-soft);
  border: 1px solid rgba(34, 197, 94, 0.2);
  border-radius: 9999px;
  padding: 6px 16px;
  margin: 0 auto 24px;
  width: fit-content;
}
.match-badge svg { width: 16px; height: 16px; }
.match-badge-text { font-size: 14px; font-weight: 600; color: var(--campus-state-success); }

/* 详情 */
.breakdown-card { padding: 20px; margin-bottom: 22px; }
.breakdown-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--campus-card-foreground);
  margin-bottom: 16px;
}
.breakdown-title svg { width: 18px; height: 18px; }
.breakdown-list { display: flex; flex-direction: column; gap: 12px; }
.breakdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--campus-neutral-100);
}
.breakdown-item:last-child { border-bottom: none; }
.breakdown-num {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.breakdown-num.correct { background: var(--campus-state-success-soft); color: var(--campus-state-success); }
.breakdown-num.wrong { background: var(--campus-state-error-soft); color: var(--campus-state-error); }
.breakdown-num.partial { background: var(--campus-state-warning-soft); color: var(--campus-state-warning); }
.breakdown-question {
  flex: 1;
  font-size: 13px;
  color: var(--campus-card-foreground);
  line-height: 1.45;
}
.breakdown-status {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  white-space: nowrap;
}
.breakdown-status.correct { background: var(--campus-state-success-soft); color: var(--campus-state-success); }
.breakdown-status.wrong { background: var(--campus-state-error-soft); color: var(--campus-state-error); }
.breakdown-status.partial { background: var(--campus-state-warning-soft); color: var(--campus-state-warning); }

.qr-sub {
  display: block;
  text-align: center;
  font-size: 14px;
  color: var(--campus-muted-foreground);
  margin-bottom: 20px;
  line-height: 1.5;
}

/* 按钮 */
.actions { display: flex; flex-direction: column; gap: 12px; }
.qr-primary { padding: 15px; font-size: 16px; }
.qr-outline {
  width: 100%;
  padding: 15px;
  background: #fff;
  color: var(--campus-primary);
  border: 1.5px solid var(--campus-primary);
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
}
.qr-outline:active { background: var(--campus-primary-soft); }
.qr-ghost {
  width: 100%;
  padding: 13px;
  background: none;
  color: var(--campus-muted-foreground);
  border: none;
  font-size: 15px;
  font-weight: 500;
}
.qr-ghost:active { opacity: 0.6; }
.bottom-space { height: 16px; }
</style>
