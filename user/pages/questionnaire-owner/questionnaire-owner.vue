<template>
  <view class="page-shell qo-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="失主自证">
      <template #right>
        <view class="o-timer">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-warning)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <text>{{ timeText }}</text>
        </view>
      </template>
    </app-header>

    <view class="content">
      <!-- 闭环二上下文 -->
      <view class="loop-banner">
        <view class="loop-badge">公共池认领 · 失主自证</view>
        <text class="loop-text">请凭记忆回答以下问题。同类相似物品（如两把黑伞）需答出独有特征才能确认归属。</text>
      </view>

      <!-- 物品照片占位 -->
      <view class="item-photo">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-300)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
      </view>

      <!-- 加载中 -->
      <view class="q-loading" v-if="loading">
        <text>正在生成验证题目...</text>
      </view>

      <!-- 无题目 -->
      <view class="q-empty soft-card" v-else-if="questions.length === 0">
        <text>暂无可验证题目，请返回补充更多物品特征描述后重试</text>
      </view>

      <template v-else>
        <!-- 进度指示 -->
        <view class="progress-indicator">
          <view class="progress-dots">
            <view
              v-for="(q, i) in questions"
              :key="q.id"
              class="pdot"
              :class="{ active: i === current, done: i < current }"
            ></view>
          </view>
          <text class="progress-label">第 {{ current + 1 }}/{{ questions.length }} 题</text>
        </view>

        <!-- 题目卡 -->
        <view class="q-card soft-card">
          <text class="q-number">Question {{ String(current + 1).padStart(2, '0') }}</text>
          <text class="q-text">{{ questions[current].q }}</text>

          <view class="opts">
            <view
              class="opt opt-yes"
              :class="{ selected: answers[current] === true }"
              @tap="selectAnswer(true)"
            >
              <text>是</text>
              <svg v-if="answers[current] === true" class="opt-check" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </view>
            <view
              class="opt opt-no"
              :class="{ selected: answers[current] === false }"
              @tap="selectAnswer(false)"
            >
              <text>否</text>
              <svg v-if="answers[current] === false" class="opt-check" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </view>
            <view
              class="opt opt-uncertain"
              :class="{ selected: answers[current] === 'uncertain' }"
              @tap="selectAnswer('uncertain')"
            >
              <text>无法确认</text>
              <svg v-if="answers[current] === 'uncertain'" class="opt-check" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </view>
          </view>
        </view>

        <button class="btn-gradient q-submit" @tap="next" :disabled="submitting">
          {{ current < questions.length - 1 ? '下一题' : (submitting ? '提交中...' : '提交验证') }}
        </button>
      </template>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { submit as submitApi } from '../../api/questionnaire'
import {
  generateVerificationQuestions,
  scoreVerification,
  isQuestionnaireExpired,
  getRemainingAttempts,
  QUESTION_ENGINE_CONFIG
} from '../../api/questionEngine.js'
import { classifyAllFeatures } from '../../utils/featureClassifier.js'

const itemId = ref('')
const loading = ref(true)
const submitting = ref(false)
const startedAt = ref(Date.now())
const questionSet = ref(null)

/* 倒计时 */
const remain = ref(QUESTION_ENGINE_CONFIG.timeLimitSeconds)
let timer = null
const timeText = computed(() => {
  const m = Math.floor(remain.value / 60)
  const s = remain.value % 60
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s
})

onLoad(async (q) => {
  const attemptIndex = parseInt(q?.attemptIndex) || 0
  startedAt.value = Date.now()
  itemId.value = (q && q.itemId) || ''

  // 构建物品数据：优先使用 description 参数中的结构化特征
  const rawDescription = q?.description || ''
  let itemData = { name: '该物品' }

  // 尝试获取物品基本信息
  if (itemId.value) {
    try {
      const mod = await import('../../api/match')
      const res = await mod.getDetail(itemId.value)
      const d = res?.data
      if (d) {
        itemData.name = d.poolName || d.name || d.itemName || '该物品'
        itemData.category = d.category || d.subCategory || ''
        // 如果 API 返回了 features，直接使用
        if (d.features && Array.isArray(d.features)) {
          itemData.features = d.features
        }
      }
    } catch (_) {
      console.warn('[questionnaire-owner] fetch detail failed:', _)
    }
  }

  // 使用 description 参数：可能是结构化 JSON 或纯文本
  if (rawDescription && !itemData.features) {
    try {
      const parsed = JSON.parse(rawDescription)
      if (parsed.features && Array.isArray(parsed.features)) {
        // 已分类好的特征数组
        itemData.features = parsed.features
      } else if (parsed.dimensions && Array.isArray(parsed.dimensions)) {
        // 原始维度数据，需要分类
        const classified = classifyAllFeatures(parsed.dimensions)
        itemData.features = classified.features
      }
      if (parsed.name) itemData.name = parsed.name
      if (parsed.category) itemData.category = parsed.category
    } catch {
      // 纯文本描述 — 作为一份简单特征传入
      itemData.features = [{
        key: 'owner_desc',
        location: '',
        type: '描述',
        detail: rawDescription,
        class: 'distinctive',
        classReason: '失主自述特征'
      }]
      itemData.description = rawDescription
    }
  }

  questionSet.value = generateVerificationQuestions(itemData, attemptIndex)
  loading.value = false

  // 启动倒计时
  timer = setInterval(() => {
    if (remain.value > 0) {
      remain.value--
    } else {
      clearInterval(timer)
      timer = null
      if (!submitting.value) {
        // 超时自动提交
        autoSubmit()
      }
    }
  }, 1000)
})
onUnload(() => { if (timer) { clearInterval(timer); timer = null } })

const questions = computed(() => questionSet.value?.questions || [])
const current = ref(0)
const answers = ref([])

function selectAnswer (val) {
  answers.value[current.value] = val
}
function next () {
  if (answers.value[current.value] === undefined) {
    uni.showToast({ title: '请先选择一项', icon: 'none' })
    return
  }
  if (current.value < questions.value.length - 1) {
    current.value++
  } else {
    doSubmit()
  }
}
function autoSubmit () {
  // 超时：未答题填第三态
  for (let i = 0; i < questions.value.length; i++) {
    if (answers.value[i] === undefined) {
      answers.value[i] = 'uncertain'
    }
  }
  uni.showToast({ title: '时间到，已自动提交', icon: 'none', duration: 2000 })
  doSubmit()
}
function doSubmit () {
  if (isQuestionnaireExpired(startedAt.value)) {
    uni.showToast({ title: '答题已超时，请重新开始', icon: 'none' })
    return
  }
  // 验证所有题目已答
  for (let i = 0; i < questions.value.length; i++) {
    if (answers.value[i] === undefined) {
      uni.showToast({ title: '请完成所有题目', icon: 'none' })
      current.value = i
      return
    }
  }

  if (submitting.value) return
  submitting.value = true
  if (timer) { clearInterval(timer); timer = null }

  uni.showLoading({ title: '验证中' })

  // 1. 出题引擎判分
  const scoreResult = scoreVerification(questions.value, answers.value)

  // 2. 保持兼容：调用原 questionnaire submit
  const payload = {
    role: 'owner',
    itemId: itemId.value,
    answers: questions.value.map((q, i) => {
      const a = answers.value[i]
      return a === true ? '是' : a === false ? '否' : a === 'uncertain' ? '无法确认' : ''
    }),
    engineResult: {
      score: scoreResult.score,
      passed: scoreResult.passed,
      needImageVerify: scoreResult.needImageVerify,
      distinctiveCorrect: scoreResult.distinctiveCorrect,
      distinctiveTotal: scoreResult.distinctiveTotal,
      negativeCorrect: scoreResult.negativeCorrect,
      negativeTotal: scoreResult.negativeTotal
    }
  }

  submitApi(payload).then(() => {
    uni.hideLoading()
  }).catch(() => {
    uni.hideLoading()
  })

  // 3. 根据判分结果路由
  const { passed, needImageVerify } = scoreResult
  const attemptIndex = parseInt((questionSet.value?.meta?.attemptIndex) || 0)
  const { remaining, frozen } = getRemainingAttempts(attemptIndex + 1)

  uni.hideLoading()
  setTimeout(() => {
    if (passed) {
      uni.navigateTo({
        url: `/pages/verify-pass/verify-pass?score=${scoreResult.score}&itemId=${itemId.value}&role=owner`
      })
    } else if (needImageVerify) {
      uni.navigateTo({
        url: `/pages/manual-review/manual-review?score=${scoreResult.score}&itemId=${itemId.value}&role=owner`
      })
    } else {
      uni.navigateTo({
        url: `/pages/verify-fail/verify-fail?remaining=${remaining}&frozen=${frozen}&score=${scoreResult.score}&itemId=${itemId.value}&role=owner`
      })
    }
  }, 600)
}
</script>

<style scoped>
.qo-root { background: var(--campus-bg, #F2F5F7); }
.content { position: relative; z-index: 1; padding: 8px 16px 0; }

.o-timer {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--campus-state-warning);
  background: var(--campus-state-warning-soft);
  padding: 6px 12px;
  border-radius: 9999px;
}
.o-timer svg { width: 16px; height: 16px; }
.o-timer text { font-variant-numeric: tabular-nums; }

/* 闭环横幅 */
.loop-banner {
  margin: 0 0 16px;
  padding: 12px 16px;
  background: var(--campus-state-info-soft);
  border: 1px solid rgba(59, 130, 246, 0.12);
  border-radius: 12px;
}
.loop-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: var(--campus-state-info);
  background: rgba(59, 130, 246, 0.1);
  padding: 2px 8px;
  border-radius: 6px;
  margin-bottom: 6px;
}
.loop-text { display: block; font-size: 13px; color: var(--campus-muted-foreground); line-height: 1.5; }

/* 物品照片 */
.item-photo {
  width: 100%;
  height: 160px;
  border-radius: 16px;
  background: var(--campus-neutral-100);
  border: 1px solid var(--campus-border);
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.item-photo svg { width: 48px; height: 48px; }

/* 加载 / 空态 */
.q-loading {
  padding: 60px 20px;
  text-align: center;
  font-size: 15px;
  color: var(--campus-muted-foreground);
}
.q-empty {
  padding: 40px 20px;
  text-align: center;
  font-size: 14px;
  color: var(--campus-neutral-400);
}

/* 进度 */
.progress-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 22px;
}
.progress-dots { display: flex; gap: 6px; }
.pdot { width: 8px; height: 8px; border-radius: 50%; background: var(--campus-neutral-200); }
.pdot.active { background: var(--campus-primary); width: 24px; border-radius: 9999px; }
.pdot.done { background: var(--campus-state-success); }
.progress-label { font-size: 13px; font-weight: 600; color: var(--campus-primary); }

/* 题目卡 */
.q-card {
  padding: 26px 20px;
  margin-bottom: 22px;
  display: flex;
  flex-direction: column;
}
.q-number {
  font-size: 11px;
  font-weight: 600;
  color: var(--campus-primary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 12px;
}
.q-text {
  font-size: 18px;
  font-weight: 700;
  color: var(--campus-foreground);
  line-height: 1.5;
  margin-bottom: 26px;
}

/* 选项 */
.opts { display: flex; flex-direction: column; gap: 12px; }
.opt {
  position: relative;
  width: 100%;
  padding: 16px;
  border: 1.5px solid var(--campus-border);
  border-radius: 16px;
  background: #fff;
  font-size: 16px;
  font-weight: 500;
  color: var(--campus-card-foreground);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 150ms ease;
}
.opt:active { transform: scale(0.98); }
.opt.selected {
  background: var(--grad-primary);
  border-color: transparent;
  color: #fff;
  box-shadow: var(--sh-card);
}

/* 无法确认 - 灰色第三态 */
.opt-uncertain {
  background: var(--campus-neutral-50, #F7F8FA);
  border-color: var(--campus-neutral-200, #E4E8EC);
  color: var(--campus-neutral-400, #9AA3AE);
}
.opt-uncertain.selected {
  background: var(--campus-neutral-300, #C4CDD5);
  border-color: transparent;
  color: #fff;
  box-shadow: none;
}

.opt-check { width: 20px; height: 20px; position: absolute; right: 14px; }

.q-submit { padding: 15px; font-size: 16px; }
.bottom-space { height: 16px; }
</style>
