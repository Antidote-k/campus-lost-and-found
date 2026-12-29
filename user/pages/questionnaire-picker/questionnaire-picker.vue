<template>
  <view class="page-shell qp-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="拾取人答题">
      <template #right>
        <view class="o-timer" v-if="remain > 0">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-state-warning)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <text>{{ timeText }}</text>
        </view>
      </template>
    </app-header>

    <view class="content">
      <!-- 闭环上下文 -->
      <view class="context-card">
        <view class="context-badge">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <text>闭环一 · AI主动匹配</text>
        </view>
        <text class="context-text">请观察手中的实物，如实回答以下问题</text>
      </view>

      <!-- 物品参考卡 -->
      <view class="item-card soft-card">
        <view class="item-thumb">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-400)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </view>
        <view class="item-info">
          <text class="item-name">{{ pickerItemName }}</text>
          <text class="item-loc">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-neutral-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            拾取于：{{ poolPlace || "--" }}
          </text>
        </view>
      </view>

      <!-- 加载中 -->
      <view class="q-loading" v-if="loading">
        <text>正在生成验证题目...</text>
      </view>

      <!-- 题目卡 -->
      <view class="q-card soft-card" v-else-if="questions.length > 0">
        <view class="q-head">
          <text class="q-counter">第 {{ current + 1 }} 题，共 {{ questions.length }} 题</text>
        </view>

        <view class="q-bar">
          <view class="q-bar-fill" :style="{ width: progress + '%' }"></view>
        </view>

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

      <!-- 无题目 -->
      <view class="q-empty soft-card" v-else>
        <text>暂无可验证题目，请返回重试</text>
      </view>

      <text class="bottom-tip" v-if="questions.length > 0">请根据实物实际情况如实回答，无需猜测</text>

      <!-- 进度圆点 -->
      <view class="dots" v-if="questions.length > 0">
        <view
          v-for="(q, i) in questions"
          :key="q.id"
          class="dot"
          :class="{ active: i === current, done: i < current }"
        ></view>
      </view>

      <button
        class="btn-gradient q-submit"
        @tap="next"
        v-if="questions.length > 0"
        :disabled="submitting"
      >
        {{ current < questions.length - 1 ? '下一题' : (submitting ? '提交中...' : '提交') }}
      </button>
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

const itemId = ref('')
const pickerItemName = ref('物品')
const poolPlace = ref('')
const loading = ref(true)
const submitting = ref(false)
const startedAt = ref(Date.now())
const questionSet = ref(null) // { questions, meta }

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

  if (q?.itemId) {
    itemId.value = q.itemId
    try {
      const mod = await import('../../api/match')
      const res = await mod.getDetail(q.itemId)
      const d = res?.data
      if (d) {
        pickerItemName.value = d.poolName || d.name || '物品'
        poolPlace.value = d.poolPlace || ''
      }
      // 基于物品信息生成题目
      const itemData = d || { name: pickerItemName.value }
      questionSet.value = generateVerificationQuestions(itemData, attemptIndex)
    } catch (_) {
      console.warn('[questionnaire-picker] op failed:', _)
      // 降级：使用默认物品名生成题目，确保答题流程仍可继续
      pickerItemName.value = pickerItemName.value || '该物品'
      questionSet.value = generateVerificationQuestions({ name: pickerItemName.value, id: q?.itemId }, attemptIndex)
    }
  } else {
    questionSet.value = generateVerificationQuestions({ name: '该物品' }, 0)
  }
  loading.value = false

  // 启动倒计时
  timer = setInterval(() => {
    if (remain.value > 0) {
      remain.value--
    } else {
      clearInterval(timer)
      timer = null
      if (!submitting.value) {
        uni.showToast({ title: '答题时间已到，请重新开始', icon: 'none' })
      }
    }
  }, 1000)
})
onUnload(() => { if (timer) { clearInterval(timer); timer = null } })

const questions = computed(() => questionSet.value?.questions || [])
const current = ref(0)
const answers = ref([])
const progress = computed(() => {
  if (questions.value.length === 0) return 0
  return Math.round(((current.value + 1) / questions.value.length) * 100)
})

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
    submit()
  }
}
function submit () {
  // 检查是否已过期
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
    role: 'picker',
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
    // submitApi 失败不影响判分路由
  })

  // 3. 根据判分结果路由
  const { passed, needImageVerify } = scoreResult
  const attemptIndex = parseInt((questionSet.value?.meta?.attemptIndex) || 0)
  const { remaining, frozen } = getRemainingAttempts(attemptIndex + 1)

  uni.hideLoading()
  setTimeout(() => {
    if (passed) {
      uni.navigateTo({
        url: `/pages/verify-pass/verify-pass?score=${scoreResult.score}&itemId=${itemId.value}`
      })
    } else if (needImageVerify) {
      uni.navigateTo({
        url: `/pages/manual-review/manual-review?score=${scoreResult.score}&itemId=${itemId.value}`
      })
    } else {
      uni.navigateTo({
        url: `/pages/verify-fail/verify-fail?remaining=${remaining}&frozen=${frozen}&score=${scoreResult.score}&itemId=${itemId.value}`
      })
    }
  }, 600)
}
</script>

<style scoped>
.qp-root { background: var(--campus-bg, #F2F5F7); }
.content { position: relative; z-index: 1; padding: 8px 16px 0; }

/* 定时器 */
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

/* 上下文卡 */
.context-card {
  background: var(--campus-primary-soft);
  border: 1px solid var(--campus-primary-muted);
  border-radius: 14px;
  padding: 14px 16px;
  margin-bottom: 14px;
}
.context-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--campus-primary);
  background: var(--campus-primary-muted);
  padding: 3px 10px;
  border-radius: 6px;
  margin-bottom: 8px;
}
.context-badge svg { width: 12px; height: 12px; }
.context-text { display: block; font-size: 13px; color: var(--campus-muted-foreground); line-height: 1.5; }

/* 物品卡 */
.item-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 14px;
}
.item-thumb {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: var(--campus-neutral-100);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.item-thumb svg { width: 24px; height: 24px; }
.item-info { flex: 1; min-width: 0; }
.item-name {
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: var(--campus-foreground);
  margin-bottom: 3px;
}
.item-loc {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--campus-neutral-400);
}
.item-loc svg { width: 13px; height: 13px; }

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

/* 题目卡 */
.q-card {
  padding: 22px 18px 24px;
  display: flex;
  flex-direction: column;
}
.q-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.q-counter { font-size: 13px; font-weight: 600; color: var(--campus-muted-foreground); }

.q-bar {
  width: 100%;
  height: 4px;
  background: var(--campus-neutral-200);
  border-radius: 9999px;
  overflow: hidden;
  margin-bottom: 20px;
}
.q-bar-fill {
  height: 100%;
  background: var(--grad-primary);
  border-radius: 9999px;
  transition: width 200ms ease;
}

.q-text {
  font-size: 17px;
  font-weight: 700;
  color: var(--campus-foreground);
  line-height: 1.6;
  margin-bottom: 24px;
}

/* 选项 */
.opts { display: flex; flex-direction: column; gap: 12px; }
.opt {
  position: relative;
  width: 100%;
  padding: 16px;
  border: 1.5px solid var(--campus-border);
  border-radius: 12px;
  background: #fff;
  font-size: 15px;
  font-weight: 600;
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

.bottom-tip {
  display: block;
  text-align: center;
  font-size: 12px;
  color: var(--campus-neutral-400);
  line-height: 1.5;
  padding: 14px 0 4px;
}

/* 进度点 */
.dots { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 0 18px; }
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--campus-neutral-200);
}
.dot.active { background: var(--campus-primary); width: 24px; border-radius: 9999px; }
.dot.done { background: var(--campus-state-success); }

.q-submit { margin-top: 4px; padding: 15px; font-size: 16px; }
.bottom-space { height: 16px; }
</style>
