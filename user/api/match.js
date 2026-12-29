// ============================================================
// AI 匹配（Mock 层 · 语义引擎版）
// ------------------------------------------------------------
// 核心价值：把「失主丢失物品(items)」与「公共池拾取物品(pool)」做相似度比对，
// 输出匹配记录 + 驱动 ai-monitor 拉真实监控项。
//
// 第四轮重构：匹配内核从 Jaccard 精确分词切换为本地语义引擎
// （api/semanticEngine.js），解决同义词漏配问题：
//   「蓝牙耳机」vs「无线耳机」、「黑色双肩包」vs「书包」等。
// 引擎预留 cloud 模式接口位，第二期可无缝切换 text-embedding-v4。
//
// 阈值校准说明（基于本地引擎 7 组测试用例的分数分布）：
//   完全一致物品 ≈99 / 同义词+属性吻合 ≈83-90 / 同义词命中 ≈65-79
//   独特物品描述重叠 ≈77-79 / 不相关物品 ≈0-10
//   FOUND=80（同义且属性基本吻合才自动判定"已找到"）
//   MATCHING=55（同义命中或描述显著重叠，列入"匹配中"供人工确认）
//   误报由后续问卷自证环节兜底，阈值适度放宽不会造成冒领风险。
// 读写分离：状态回写集中在 syncMatchStatus()，读取函数无副作用。
// ============================================================
import { request, USE_MOCK } from '../utils/request'
import { items, pool, saveDB } from './mockDB'
import { semanticScore } from './semanticEngine'

// —— 匹配阈值（本地语义引擎校准值；云端向量模式可恢复 85/60） ——
const FOUND_THRESHOLD = 80
const MATCHING_THRESHOLD = 55

function bestMatchFor(lostItem) {
  let best = null
  let bestScore = 0
  for (const p of pool) {
    if (p.status !== 'in_pool') continue // 已认领/已归还的池内物品不参与匹配
    const sc = semanticScore(lostItem, p)
    if (sc > bestScore) { bestScore = sc; best = p }
  }
  return { poolItem: best, score: bestScore }
}

// 失主物品 → 监控页状态（monitoring / matching / found / paused）
function monitorStatus(it) {
  if (it.paused) return 'paused'
  if (it.status === 'matched' || it.status === 'returned') return 'found'
  if (it.status === 'lost') return 'matching'
  return 'monitoring'
}

// 失主物品 → 监控页图标类型（bag / card / book / other）
function monitorType(it) {
  if (it.category === '箱包') return 'bag'
  if (it.category === '证件') return 'card'
  if (it.category === '文具') return 'book'
  return 'other'
}

// ============================================================
// 显式状态回写（读写分离）：匹配达标时推进状态机并持久化。
// 由调用方在合适时机主动调用（如打开匹配记录页、App 前台恢复时）。
// ============================================================
export function syncMatchStatus() {
  let changed = false
  items.forEach((it) => {
    if (it.status !== 'lost') return
    const { poolItem, score } = bestMatchFor(it)
    // 匹配达标 → 失主物品进入 matched（匹配→认领环节的数据依据）
    if (score >= FOUND_THRESHOLD) { it.status = 'matched'; changed = true }
    // 公共池物品首次命中高分匹配时标记 matched（未认领前的中间态）
    if (score >= FOUND_THRESHOLD && poolItem && poolItem.uploadStatus === 'matching') {
      poolItem.uploadStatus = 'matched'
      changed = true
    }
  })
  if (changed) saveDB()
  return changed
}

// ============================================================
// 监控控制（暂停/恢复/取消，回写 mockDB 并持久化）
// ============================================================

/** 暂停监控（保留监控标记，状态机显示 paused） */
export function pauseMonitor(id) {
  if (USE_MOCK) {
    const it = items.find(x => x.id === id)
    if (!it) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    it.paused = true
    saveDB()
    return Promise.resolve({ code: 0, message: '已暂停监控', data: { paused: true } })
  }
  return request({ url: '/monitor/' + id + '/pause', method: 'POST' })
}

/** 恢复监控 */
export function resumeMonitor(id) {
  if (USE_MOCK) {
    const it = items.find(x => x.id === id)
    if (!it) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    it.paused = false
    saveDB()
    return Promise.resolve({ code: 0, message: '已恢复监控', data: { paused: false } })
  }
  return request({ url: '/monitor/' + id + '/resume', method: 'POST' })
}

/** 取消监控（清除监控标记，物品回到普通登记态） */
export function cancelMonitor(id) {
  if (USE_MOCK) {
    const it = items.find(x => x.id === id)
    if (!it) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    it.monitor = false
    it.paused = false
    saveDB()
    return Promise.resolve({ code: 0, message: '已取消监控', data: { monitor: false } })
  }
  return request({ url: '/monitor/' + id + '/cancel', method: 'POST' })
}

// ============================================================
// 纯读取：构建匹配记录列表（不修改任何数据）
// ============================================================
function buildRecords() {
  const lost = items.filter((it) => it.status === 'lost' || it.status === 'matched')
  return lost.map((it) => {
    const { poolItem, score } = bestMatchFor(it)
    let c = 'gray'
    let status = '未匹配'
    if (score >= FOUND_THRESHOLD) { c = 'green'; status = '已找到' }
    else if (score >= MATCHING_THRESHOLD) { c = 'orange'; status = '匹配中' }
    return {
      id: it.id,
      name: it.name,
      emoji: it.emoji,
      status,
      c,
      meta: poolItem ? `${poolItem.foundDate} ${poolItem.place}` : '暂无相似物品',
      pct: score + '%',
      poolId: poolItem ? poolItem.id : null,
      poolName: poolItem ? poolItem.name : null,
      score
    }
  })
}

/** 获取监控中的物品（items.monitor === true） */
export function getMonitoredItems() {
  if (USE_MOCK) {
    const list = items
      .filter((it) => it.monitor)
      .map((it) => {
        const { score } = bestMatchFor(it)
        const days = Math.max(1, Math.round((Date.now() - it.createdAt) / 86400000))
        return {
          id: it.id,
          name: it.name,
          type: monitorType(it),
          status: monitorStatus(it),
          days,
          // 比对次数：按监控天数真实推算（每天约 48 轮 × 池内物品数）
          comparisons: days * 48 * Math.max(1, pool.length),
          lastMatchScore: score >= MATCHING_THRESHOLD ? score : null,
          lastMatchTime: score >= MATCHING_THRESHOLD ? '刚刚' : ''
        }
      })
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  // TODO: 真后端 GET /api/monitor/items
  return request({ url: '/monitor/items', method: 'GET' })
}

/** 匹配记录：失主已丢失/已匹配物品 × 公共池最佳命中（先显式回写状态再读取） */
export function getRecords() {
  if (USE_MOCK) {
    syncMatchStatus()
    return Promise.resolve({ code: 0, message: 'ok', data: buildRecords() })
  }
  return request({ url: '/monitor/matches', method: 'GET' })
}

/** 匹配记录详情 */
export function getDetail(id) {
  if (USE_MOCK) {
    syncMatchStatus()
    const rec = buildRecords().find((r) => r.id === id)
    if (!rec) return Promise.resolve({ code: 0, message: 'ok', data: null })
    const poolItem = pool.find((p) => p.id === rec.poolId) || null
    const data = {
      ...rec,
      poolEmoji: poolItem ? poolItem.emoji : '❓',
      poolName: poolItem ? poolItem.name : '相似物品',
      poolPlace: poolItem ? poolItem.place : '',
      poolBrand: poolItem ? (poolItem.brand || '') : '',
      poolColor: poolItem ? (poolItem.color || '') : '',
      poolDesc: poolItem ? (poolItem.desc || '') : '',
      poolFoundDate: poolItem ? (poolItem.foundDate || '') : '',
      // 失主侧物品信息（对比卡左栏动态渲染用）
      itemName: rec.name,
      itemEmoji: (() => { const it = items.find(x => x.id === id); return it ? (it.emoji || '📦') : '📦' })(),
      itemLostPlace: (() => { const it = items.find(x => x.id === id); return it ? (it.lostPlace || '') : '' })(),
      itemLostTime: (() => { const it = items.find(x => x.id === id); return it ? (it.lostTime || '') : '' })(),
      itemCategory: (() => { const it = items.find(x => x.id === id); return it ? (it.category || '') : '' })(),
      itemBrand: (() => { const it = items.find(x => x.id === id); return it ? (it.brand || '') : '' })(),
      itemColor: (() => { const it = items.find(x => x.id === id); return it ? (it.color || '') : '' })()
    }
    return Promise.resolve({ code: 0, message: 'ok', data })
  }
  return request({ url: '/monitor/' + id, method: 'GET' })
}

/**
 * 指定物品的匹配历史（monitor-item-detail 动态渲染用）
 * 返回该物品对公共池全部候选的得分排序（Top N），按分数分级。
 */
export function getMatchHistory(itemId) {
  if (USE_MOCK) {
    const it = items.find(x => x.id === itemId)
    if (!it) return Promise.resolve({ code: 0, message: 'ok', data: [] })
    const candidates = pool
      .filter((p) => p.status === 'in_pool' || p.status === 'claimed' || p.status === 'returned')
      .map((p) => ({ poolItem: p, score: semanticScore(it, p) }))
      .filter((x) => x.score >= 30)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((x, i) => {
        let type = 'low'
        let title = '低相似匹配'
        if (x.score >= FOUND_THRESHOLD) { type = 'success'; title = '匹配成功' }
        else if (x.score >= MATCHING_THRESHOLD) { type = 'warning'; title = '高相似匹配' }
        return {
          id: itemId + '_mh_' + i,
          title: `${title} - 公共池「${x.poolItem.name}」`,
          score: x.score,
          time: i === 0 ? '刚刚' : `${i + 1} 轮比对前`,
          type,
          poolId: x.poolItem.id
        }
      })
    return Promise.resolve({ code: 0, message: 'ok', data: candidates })
  }
  return request({ url: '/monitor/' + itemId + '/history', method: 'GET' })
}

/** 公共池候选（定向匹配页用） */
export function getPoolItems() {
  if (USE_MOCK) {
    return Promise.resolve({ code: 0, message: 'ok', data: pool.filter((p) => p.status === 'in_pool') })
  }
  return request({ url: '/pool-items', method: 'GET' })
}
