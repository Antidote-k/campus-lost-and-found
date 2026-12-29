// ============================================================
// 出题引擎
// 从物主结构化痕迹描述生成验证问卷
// 核心设计：
//   1. 独占特征正向题（必须全对）
//   2. 否定题（混入物品确定没有的特征，堵死全"是"策略）
//   3. 通用正向题（填充至 8-10 题）
//   4. 第三态"无法确认"（不得分也不扣分）
//   5. 题目随机打乱
//   6. 每次尝试从题库换题（seeded shuffle）
// ============================================================

import { FEATURE_CLASS } from '../utils/featureClassifier.js'

/**
 * 题库配置
 */
export const QUESTION_ENGINE_CONFIG = {
  totalQuestions: 10,         // 总题数
  maxDistinctive: 5,          // 最多独占特征题
  negativeCount: 3,           // 否定题数量
  timeLimitSeconds: 300,      // 作答限时 5 分钟
  maxAttempts: 3,             // 同一物品最多尝试次数
  passThreshold: 80,          // 及格线
  freezeAfterAttempts: 3      // 超限冻结
}

/**
 * 否定题模板库（按物品类别）
 * 这些都是假设物品「没有」的特征——用来检验拾取人是否在瞎猜
 */
const NEGATIVE_TEMPLATES = {
  '耳机': [
    '耳机线是否有明显的打结或胶带缠绕痕迹？',
    '充电仓表面是否有大面积掉漆或刮花？',
    '耳塞是否为非原装的第三方替换件？',
    '耳机是否有明显的浸水或潮湿痕迹？'
  ],
  '水杯': [
    '杯盖是否有裂纹或破损？',
    '杯身是否有大块贴纸或胶带覆盖？',
    '杯底是否有明显的锈迹或腐蚀？',
    '杯内壁是否有明显的水垢或茶渍堆积？'
  ],
  '箱包': [
    '书包背带是否有断裂或缝补痕迹？',
    '书包内部是否有大面积的墨水渍或水渍？',
    '拉链是否卡顿或缺失拉链头？',
    '书包底部是否有明显的磨损穿洞？'
  ],
  '文具': [
    '笔身是否有咬痕或明显的变形？',
    '笔记本封面是否有大面积撕毁或缺失？',
    '文具盒/袋是否有明显的异味？'
  ],
  '证件': [
    '证件照片是否模糊不清？',
    '证件是否有折痕贯穿整个卡面？',
    '证件是否已过期？'
  ],
  '电子产品': [
    '屏幕是否有明显的裂痕或碎屏？',
    '设备是否无法开机或电池已完全耗尽？',
    '是否有非原装的维修痕迹或拆卸痕迹？',
    '充电口是否有明显的松动或接触不良？'
  ],
  '服装': [
    '衣物是否有明显的污渍或褪色？',
    '拉链或纽扣是否有缺失或损坏？',
    '衣物是否有明显的缩水或变形？'
  ],
  '__generic': [
    '物品表面是否有大面积掉漆或刮花？',
    '物品是否附带非原装的配件或包装？',
    '物品是否有明显的重新喷漆或修补痕迹？',
    '物品是否有异味或异常声响？'
  ]
}

/**
 * 通用正向题模板
 */
const GENERIC_TEMPLATES = [
  '请确认该物品的主要颜色是什么？',
  '该物品的品牌（如有）是什么？',
  '请描述该物品的材质或手感。',
  '你最后一次见到该物品是在什么地方？',
  '该物品是否附带任何配件（如保护壳、挂绳等）？'
]

// ============================================================
// 种子随机数（保证同一次尝试的题目顺序一致，不同尝试换题）
// ============================================================
function seededShuffle(arr, seed) {
  const a = [...arr]
  let s = seed
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807 + 0) % 2147483647
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ============================================================
// 主入口：生成验证问卷
// ============================================================

/**
 * 从物主痕迹描述生成验证问卷
 * @param {Object} item - 物品对象（含 features 数组和基本信息）
 * @param {number} attemptIndex - 第几次尝试（0-based），用于换题
 * @returns {Object} { questions, meta }
 */
export function generateVerificationQuestions(item, attemptIndex = 0) {
  const questions = []
  const features = (item && item.features) || []
  const itemName = (item && item.name) || '该物品'
  const category = (item && (item.category || item.subCategory)) || ''

  // —— 1. 独占特征正向题（必须全对）——
  const distinctiveFeatures = features.filter(f => f.class === FEATURE_CLASS.DISTINCTIVE)
  const shuffledDistinctive = seededShuffle(distinctiveFeatures, 1000 + attemptIndex * 100)

  shuffledDistinctive.slice(0, QUESTION_ENGINE_CONFIG.maxDistinctive).forEach((f, i) => {
    const loc = f.location || '物品上'
    const detail = f.detail || f.type || '以下特征'
    questions.push({
      id: `d_${i}`,
      q: `${loc}是否有${detail}？`,
      expectAnswer: true,
      isDistinctive: true,
      isNegative: false,
      source: f.key || 'distinctive',
      weight: 20  // 独占特征题权重 20 分
    })
  })

  // —— 2. 否定题 ——
  const negTemplates = NEGATIVE_TEMPLATES[category] || NEGATIVE_TEMPLATES.__generic
  const shuffledNegative = seededShuffle(negTemplates, 2000 + attemptIndex * 200)
  shuffledNegative.slice(0, QUESTION_ENGINE_CONFIG.negativeCount).forEach((qText, i) => {
    questions.push({
      id: `n_${i}`,
      q: qText,
      expectAnswer: false,     // 期望答案为"否"
      isDistinctive: false,
      isNegative: true,
      source: 'negative',
      weight: 15               // 否定题权重 15 分，答错扣 15 分
    })
  })

  // —— 3. 通用正向题 ——
  const remaining = QUESTION_ENGINE_CONFIG.totalQuestions - questions.length
  const shuffledGeneric = seededShuffle(GENERIC_TEMPLATES, 3000 + attemptIndex * 300)
  shuffledGeneric.slice(0, Math.max(0, remaining)).forEach((qText, i) => {
    questions.push({
      id: `g_${i}`,
      q: qText.replace('该物品', itemName),
      expectAnswer: true,
      isDistinctive: false,
      isNegative: false,
      source: 'generic',
      weight: 10               // 通用题权重 10 分
    })
  })

  // 最终打乱全部题目顺序
  const finalQuestions = seededShuffle(questions, 4000 + attemptIndex * 400)

  return {
    questions: finalQuestions,
    meta: {
      total: finalQuestions.length,
      distinctiveCount: finalQuestions.filter(q => q.isDistinctive).length,
      negativeCount: finalQuestions.filter(q => q.isNegative).length,
      genericCount: finalQuestions.filter(q => q.source === 'generic').length,
      attemptIndex
    }
  }
}

// ============================================================
// 判分算法
// ============================================================

/**
 * 对答卷进行判分
 * @param {Array} questions - 题目列表（generateVerificationQuestions 输出）
 * @param {Array<string|boolean|null>} answers - 用户答案
 *   - true: 是
 *   - false: 否
 *   - 'uncertain': 无法确认（第三态）
 *   - null/undefined: 未作答
 * @returns {Object} { score, passed, needImageVerify, details }
 */
export function scoreVerification(questions, answers) {
  let score = 0
  let maxScore = 0
  let distinctiveCorrect = 0
  let distinctiveTotal = 0
  let negativeCorrect = 0
  let negativeTotal = 0
  const details = []

  questions.forEach((q, i) => {
    const answer = answers[i]
    maxScore += q.weight

    // 第三态或未作答：不得分也不扣分
    if (answer === 'uncertain' || answer === null || answer === undefined) {
      details.push({ q: q.q, answer: 'uncertain', expected: q.expectAnswer, correct: null, scoreImpact: 0 })
      return
    }

    const isCorrect = (answer === true && q.expectAnswer === true) ||
                      (answer === false && q.expectAnswer === false)

    if (q.isDistinctive) {
      distinctiveTotal++
      if (isCorrect) { distinctiveCorrect++; score += q.weight }
      details.push({ q: q.q, answer, expected: q.expectAnswer, correct: true, scoreImpact: isCorrect ? q.weight : 0 })
    } else if (q.isNegative) {
      negativeTotal++
      if (isCorrect) { negativeCorrect++; score += q.weight }
      else { score -= q.weight }  // 否定题答错扣分！
      details.push({ q: q.q, answer, expected: q.expectAnswer, correct: isCorrect, scoreImpact: isCorrect ? q.weight : -q.weight })
    } else {
      if (isCorrect) score += q.weight
      details.push({ q: q.q, answer, expected: q.expectAnswer, correct: isCorrect, scoreImpact: isCorrect ? q.weight : 0 })
    }
  })

  // 归一化到 0-100
  const normalized = Math.max(0, Math.round((score / maxScore) * 100))

  // 判定规则：
  // 1. 独占特征题必须全对
  // 2. 否定题必须全对
  // 3. 归一化总分 ≥ 80
  const allDistinctiveOk = distinctiveTotal === 0 || distinctiveCorrect === distinctiveTotal
  const allNegativeOk = negativeTotal === 0 || negativeCorrect === negativeTotal

  const passed = allDistinctiveOk && allNegativeOk && normalized >= QUESTION_ENGINE_CONFIG.passThreshold

  // 中间地带：独占+否定全对但总分不够 → 追加图像比对
  const needImageVerify = allDistinctiveOk && allNegativeOk &&
    normalized >= 60 && normalized < QUESTION_ENGINE_CONFIG.passThreshold

  return {
    score: normalized,
    maxScore,
    passed,
    needImageVerify,
    allDistinctiveOk,
    allNegativeOk,
    distinctiveCorrect,
    distinctiveTotal,
    negativeCorrect,
    negativeTotal,
    details
  }
}

/**
 * 检查问卷是否已过期
 * @param {number} startedAt - 开始时间戳
 * @returns {boolean}
 */
export function isQuestionnaireExpired(startedAt) {
  return (Date.now() - startedAt) / 1000 > QUESTION_ENGINE_CONFIG.timeLimitSeconds
}

/**
 * 获取剩余尝试次数
 * @param {number} attempted - 已尝试次数
 * @returns {{remaining: number, frozen: boolean}}
 */
export function getRemainingAttempts(attempted) {
  const remaining = Math.max(0, QUESTION_ENGINE_CONFIG.maxAttempts - attempted)
  return {
    remaining,
    frozen: attempted >= QUESTION_ENGINE_CONFIG.freezeAfterAttempts
  }
}

/**
 * 安全验证：盲猜全"是"策略能得多少分
 * 用于测试判分算法的抗攻击能力
 */
export function testBlindYesAttack(item, attemptIndex = 0) {
  const { questions } = generateVerificationQuestions(item, attemptIndex)
  const answers = questions.map(() => true)  // 全答"是"
  return scoreVerification(questions, answers)
}
