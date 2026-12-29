// ============================================================
// 核验增强模块（一期核心）
// ------------------------------------------------------------
// 针对同类相似物品（两把黑伞、两副同型号耳机）区分度不足的问题，
// 引入「区分性特征 + 多源证据融合 + 置信度分级 + 人工兜底」。
//
// 核心升级：核验从「有没有答、答案质量」升级为
// 「认领者描述与物品真实区分性特征的一致性比对」。
//
// 证据强度排序（强→弱）：
//   序列号/IMEI 精确匹配 > 区分性特征吻合 > 类别匹配 > 持有凭证（辅助）
// ============================================================

import { normalize } from '../utils/common.js'

// —— 核验等级：三级分流 ——
export const VERIFY_LEVEL = {
  AUTO_PASS: 'auto_pass',              // 高置信 ≥90：自动通过/快速确认
  MANUAL_REVIEW: 'manual_review',      // 中置信 60-90：人工详细比对
  REJECT_SUPPLEMENT: 'reject_supplement' // 低置信 <60：驳回补证
}

export const CONFIDENCE_THRESHOLD = { HIGH: 90, MID: 60 }

// ============================================================
// 区分性特征提取与比对
// ============================================================

// ---------- 文本归一化（已迁移至 utils/common.js） ----------

/**
 * 从物品记录中提取区分性特征关键词
 * 来源优先级：uniqueMarks（最强）> attrs > tags
 * @param {Object} item 物品对象（pool 或 items 中的记录）
 * @returns {string[]} 归一化后的区分性特征列表
 */
export function extractUniqueMarks(item) {
  const marks = new Set()
  const addText = (t) => {
    const s = String(t || '').trim()
    if (s && s.length >= 2) marks.add(normalize(s))
  }
  // uniqueMarks 是最强的区分性信息来源（划痕/贴纸/刻字/磨损）
  if (item && item.uniqueMarks) {
    String(item.uniqueMarks).split(/[;；,，、\s]+/).forEach(addText)
  }
  if (item) {
    const attrList = item.attrs || []
    const tagList = item.tags || []
    attrList.forEach((a) => addText(a && a.text))
    tagList.forEach((t) => addText(t && t.text))
  }
  return [...marks]
}

/**
 * 宽松匹配单个特征：claim 文本包含该特征，或有 ≥2 字重叠
 */
function markHit(claimTextNorm, mark) {
  if (claimTextNorm.includes(mark)) return true
  for (let i = 0; i <= mark.length - 2; i++) {
    if (claimTextNorm.includes(mark.slice(i, i + 2))) return true
  }
  return false
}

/**
 * 区分性特征一致性比对：认领者描述 vs 拾取记录特征
 * @param {string} claimText 认领者填写的特征描述
 * @param {Object} poolItem 拾取记录（公共池物品）
 * @returns {{hitCount:number, hitMarks:string[], total:number}}
 */
export function compareMarks(claimText, poolItem) {
  const recordMarks = extractUniqueMarks(poolItem)
  const claimNorm = normalize(claimText)
  const hitMarks = recordMarks.filter((m) => markHit(claimNorm, m))
  return { hitCount: hitMarks.length, hitMarks, total: recordMarks.length }
}

// ============================================================
// 多源证据融合置信度
// ============================================================

/**
 * 计算核验置信度（多源证据融合）
 * @param {Object} claimEvidence 认领者提交的证据
 *   - claimText: 特征描述文本
 *   - serialNo: 序列号/IMEI（可选）
 *   - hasReceipt: 是否提供购买凭证（可选）
 *   - category: 认领者声称的类别（可选）
 * @param {Object} poolItem 拾取记录
 * @returns {{score:number, evidence:string[], level:string}}
 */
export function computeVerifyConfidence(claimEvidence, poolItem) {
  const ev = claimEvidence || {}
  const rec = poolItem || {}
  let score = 0
  const evidence = []

  // 1. 序列号/IMEI 精确匹配：最强证据，直接大幅加分
  if (ev.serialNo && rec.serialNo && normalize(ev.serialNo) === normalize(rec.serialNo)) {
    score += 70
    evidence.push('序列号/IMEI 精确匹配')
  }

  // 2. 区分性特征吻合：每命中一个特征 +15，封顶 45
  const { hitCount, hitMarks } = compareMarks(ev.claimText || '', rec)
  if (hitCount > 0) {
    score += Math.min(45, hitCount * 15)
    evidence.push(hitCount + ' 项区分性特征吻合（' + hitMarks.join('、') + '）')
  }

  // 3. 类别匹配：基础分 10
  if (ev.category && rec.category && normalize(ev.category) === normalize(rec.category)) {
    score += 10
    evidence.push('类别一致')
  }

  // 4. 持有凭证：辅助加分 10（需与区分性特征交叉，单独不构成放行）
  if (ev.hasReceipt) {
    score += 10
    evidence.push('持有购买凭证（辅助，需与特征交叉核验）')
  }

  const finalScore = Math.min(100, score)
  return { score: finalScore, evidence, level: classifyConfidence(finalScore) }
}

/** 置信度三级分流 */
export function classifyConfidence(score) {
  if (score >= CONFIDENCE_THRESHOLD.HIGH) return VERIFY_LEVEL.AUTO_PASS
  if (score >= CONFIDENCE_THRESHOLD.MID) return VERIFY_LEVEL.MANUAL_REVIEW
  return VERIFY_LEVEL.REJECT_SUPPLEMENT
}

// ============================================================
// 区分性特征问答生成（同类相似 / 难归类物品）
// ============================================================

/**
 * 难归类 / 同类相似物品的「只有主人才知道」特征问题模板库
 * key 为物品名或子类名；__generic 为通用兜底
 */
export const FEATURE_QUESTION_TEMPLATES = {
  '钱包': [
    { q: '钱包内夹层装了什么？分别在哪个卡位？', hint: '如"第二卡位有银行卡，零钱袋里有小票"' },
    { q: '钱包的磨损或开裂在哪个位置？', hint: '如"拉链头磨掉了漆""右下角开线"' },
    { q: '钱包内衬是什么颜色？', hint: '如"棕色内衬""黑色绒面"' }
  ],
  '项链': [
    { q: '吊坠是什么形状？链子多长？', hint: '如"星星吊坠，45cm 链"' },
    { q: '扣环是什么样式？有无刻字？', hint: '如"龙虾扣，刻了字母"' }
  ],
  '手串': [
    { q: '手串有几颗珠子？什么材质？', hint: '如"13 颗小叶紫檀"' },
    { q: '珠子的颜色排列或隔珠是什么样？', hint: '如"一颗绿色隔珠在正中"' }
  ],
  '戒指': [
    { q: '戒指内圈刻了什么字？', hint: '如"刻了名字缩写"' },
    { q: '戒指是什么材质？有无镶嵌物？', hint: '如"银戒，镶一颗小钻"' }
  ],
  '明信片': [
    { q: '明信片上手写了什么内容？', hint: '如"写了生日祝福，署名小李"' },
    { q: '明信片的图案和邮戳是什么样？', hint: '如"风景图，盖了北京邮戳"' }
  ],
  '雨伞': [
    { q: '伞柄或伞面有什么独特标记？', hint: '如"伞柄缠了黄色胶带""伞面有名字贴纸"' },
    { q: '伞的磨损或损坏在哪里？', hint: '如"一根伞骨有点弯"' }
  ],
  '耳机': [
    { q: '耳机或充电仓有什么独特痕迹？', hint: '如"充电仓有划痕""贴了贴纸"' },
    { q: '耳机的序列号后几位是多少？', hint: '在充电仓内侧或设置中查看' }
  ],
  '钥匙': [
    { q: '钥匙串上有几个挂件？什么样？', hint: '如"一个小熊挂件+门禁卡"' },
    { q: '有几把钥匙？分别开什么？', hint: '如"3 把，宿舍/教室/信箱"' }
  ],
  '水杯': [
    { q: '杯身有什么贴纸或刻字？', hint: '如"贴了卡通贴纸""刻了名字"' },
    { q: '杯子的磨损在哪里？', hint: '如"杯底磕掉一块漆"' }
  ],
  __generic: [
    { q: '请描述这件物品上一个只有你知道的独特标记', hint: '划痕、贴纸、刻字、磨损位置等' },
    { q: '你最后一次见到它是在哪里？当时在做什么？', hint: '具体地点与场景' }
  ]
}

/**
 * 根据物品生成区分性特征问答
 * 优先使用难归类物品专属模板，否则用通用模板
 * @param {Object} item 物品对象
 * @returns {Array<{q:string, hint:string}>}
 */
export function generateFeatureQuestions(item) {
  const it = item || {}
  const candidates = [it.subCategory, it.name, it.category]
  let tpl = null
  for (const key of candidates) {
    if (key && FEATURE_QUESTION_TEMPLATES[key]) { tpl = FEATURE_QUESTION_TEMPLATES[key]; break }
  }
  if (!tpl) tpl = FEATURE_QUESTION_TEMPLATES.__generic
  return tpl.map((q) => ({ q: q.q, hint: q.hint }))
}

// ============================================================
// 分层证据漏斗主入口
// ============================================================

/**
 * 分层证据漏斗：同类相似物品核验主入口
 * 返回置信度、证据清单、核验等级与处置动作
 * @param {Object} claimEvidence 认领者证据（claimText/serialNo/hasReceipt/category）
 * @param {Object} poolItem 拾取记录
 * @returns {{score, evidence, level, pass, needManual, message}}
 */
export function verifyClaimFunnel(claimEvidence, poolItem) {
  const { score, evidence, level } = computeVerifyConfidence(claimEvidence, poolItem)
  const ACTIONS = {
    [VERIFY_LEVEL.AUTO_PASS]: { pass: true, needManual: false, message: '高置信，区分性证据充分，可进入交接' },
    [VERIFY_LEVEL.MANUAL_REVIEW]: { pass: false, needManual: true, message: '中置信，需管理员人工比对细节照片后确认' },
    [VERIFY_LEVEL.REJECT_SUPPLEMENT]: { pass: false, needManual: false, message: '区分性证据不足，请补充物品细节照片或购买凭证后重新核验' }
  }
  const action = ACTIONS[level]
  return { score, evidence, level, pass: action.pass, needManual: action.needManual, message: action.message }
}
