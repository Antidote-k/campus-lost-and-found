// 问卷自证（Mock 层）
// 问卷闭环：失主自证 / 拾取人答题 → 结果
// 核验升级（同类相似物品区分）：
// 评分不再只看「有没有答、答案质量」，而是升级为
// 「认领者答案与该物品真实区分性特征（uniqueMarks）的一致性」——
// 两把黑伞的类别答案完全相同，只有划痕/贴纸/刻字等独有特征能区分归属。
import { request, USE_MOCK } from '../utils/request'
import { questionnaires, saveDB, items } from './mockDB'
import { compareMarks, computeVerifyConfidence, classifyConfidence, VERIFY_LEVEL } from './verification'

/** 获取问卷模板（按角色：owner 失主 / picker 拾取人） */
export function getTemplate(role) {
  if (USE_MOCK) {
    const t = questionnaires.find(q => q.role === role) || null
    return Promise.resolve({ code: 0, message: 'ok', data: t })
  }
  // TODO: 真后端 GET /api/questionnaire?role=...
  return request({ url: '/questionnaire', method: 'GET', data: { role } })
}

/**
 * 提交问卷答案（模拟评分判定）
 * @param {{ role, answers: string[], passed?, score? }} payload
 */
// 答案质量判断：长度≥4、非同一字符重复、非纯数字/符号堆砌
function isQualityAnswer(a) {
  const s = String(a || '').trim()
  if (s.length < 4) return false
  if (/^(.)\1+$/.test(s)) return false
  if (/^[\d\W_]+$/.test(s)) return false
  return true
}

/**
 * 提交问卷答案（区分性特征一致性评分）
 * @param {{ role, answers: string[], itemId?, claimText?, passed?, score? }} payload
 *   - itemId: 被认领物品 id（传入后启用区分性特征一致性核验）
 *   - claimText: 认领者补充的特征描述（可选，参与特征比对）
 */
export function submit(payload = {}) {
  if (USE_MOCK) {
    const t = questionnaires.find(q => q.role === payload.role)
    const answers = payload.answers || []
    const uncertain = new Set(['不确定', '无', ''])
    const valid = answers.filter(a => a && !uncertain.has(String(a).trim())).length
    const quality = answers.filter(isQualityAnswer).length
    const validRatio = answers.length ? valid / answers.length : 0
    const qualityRatio = answers.length ? quality / answers.length : 0

    // 基础分（答案有效性 + 质量）
    const baseScore = Math.round(validRatio * 70 + qualityRatio * 30)

    // —— 区分性特征一致性核验（同类相似物品的决定性环节）——
    let score = baseScore
    let level = VERIFY_LEVEL.REJECT_SUPPLEMENT
    let markHit = 0
    let evidence = []
    const targetItem = payload.itemId ? items.find(it => it.id === payload.itemId) : null
    if (targetItem) {
      // 把所有答案拼成认领者陈述，与物品区分性特征比对
      const claimText = answers.join(' ') + ' ' + (payload.claimText || '')
      const consistency = computeVerifyConfidence(
        { claimText, category: targetItem.category },
        targetItem
      )
      const hit = compareMarks(claimText, targetItem)
      markHit = hit.hitCount
      evidence = consistency.evidence
      // 命中 ≥1 个区分性特征才算有效自证；命中越多置信度越高
      if (markHit >= 1) {
        score = Math.min(100, Math.max(baseScore, consistency.score) + markHit * 10)
      } else {
        // 无任何区分性特征命中：同类相似物品无法确认归属，降级
        score = Math.min(baseScore, 55)
      }
    }
    // 核验等级由最终分推导（含特征命中加成），保证 level 与 score 一致
    level = classifyConfidence(score)

    const passed = payload.passed !== undefined ? payload.passed : score >= 60
    if (t) {
      t.status = 'done'
      t.passed = passed
      t.score = score
      t.answers = answers
      saveDB()
    }
    return Promise.resolve({
      code: 0, message: 'ok',
      data: { passed, score, level, markHit, evidence, itemId: payload.itemId || '' }
    })
  }
  // TODO: 真后端 POST /api/questionnaire/submit
  return request({ url: '/questionnaire/submit', method: 'POST', data: payload })
}
