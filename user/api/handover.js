// 交接（Mock 层）
// 交接闭环：引导 → 生成交接码 → 追踪 → 评价
import { request, USE_MOCK } from '../utils/request'
import { handovers, nextHandoverId, addPoints, items, pool, saveDB, pushMessage } from './mockDB'
import { secureRandom } from '../utils/common.js'

/** 交接列表（按时间倒序） */
export function getList() {
  if (USE_MOCK) {
    const list = [...handovers].sort((a, b) => b.createdAt - a.createdAt)
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  // TODO: 真后端 GET /api/handovers
  return request({ url: '/handovers', method: 'GET' })
}

/** 交接详情 */
export function getDetail(id) {
  if (USE_MOCK) {
    const h = handovers.find(x => x.id === id) || null
    return Promise.resolve({ code: 0, message: 'ok', data: h })
  }
  return request({ url: '/handovers/' + id, method: 'GET' })
}

/** 确认接收（状态 transferring/pending → done，并联动物品归还状态与积分） */
export function confirmReceive(id) {
  if (USE_MOCK) {
    const h = handovers.find(x => x.id === id)
    if (!h) return Promise.resolve({ code: 404, message: '交接单不存在', data: null })
    if (h.status !== 'done') {
      h.status = 'done'
      // 联动：失主登记物品 → 已归还
      if (h.itemId) {
        const it = items.find(x => x.id === h.itemId)
        if (it) it.status = 'returned'
      }
      // 联动：公共池物品 → 已归还（不再出现在公共池）
      if (h.poolId) {
        const p = pool.find(x => x.id === h.poolId)
        if (p) { p.status = 'returned'; p.uploadStatus = 'transferred' }
      }
      // 交接完成奖励积分
      h.rewardPoints = 10
      addPoints(h.rewardPoints)
      saveDB()
      pushMessage({ type: 'claim', title: '交接已完成', summary: `「${h.itemName}」已成功归还，+10 积分`, content: '物品交接完成，感谢您的诚信参与。积分已到账，可在积分商城使用。', emoji: '🎉' })
    }
    return Promise.resolve({ code: 0, message: 'ok', data: h })
  }
  // TODO: 真后端 POST /api/handovers/:id/receive
  return request({ url: '/handovers/' + id + '/receive', method: 'POST' })
}

/**
 * 创建交接单（拾取人发起）
 * @param {{ itemName, code?, from, to, place, itemId?, poolId? }} payload
 */
export function createHandover(payload = {}) {
  if (USE_MOCK) {
    const h = {
      id: nextHandoverId(),
      itemName: payload.itemName || '未命名物品',
      code: payload.code || ('HJ-' + secureRandom(6)),
      status: 'pending',
      from: payload.from || '',
      to: payload.to || '',
      place: payload.place || '',
      itemId: payload.itemId || '',   // 关联失主登记物品（完成后置 returned）
      poolId: payload.poolId || '',   // 关联公共池物品（完成后置 returned）
      createdAt: Date.now()
    }
    handovers.unshift(h)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: h })
  }
  return request({ url: '/handovers', method: 'POST', data: payload })
}

/**
 * 提交交接评价（双向互评，供后端信用管理）
 * @param {Object} payload { handoverId, raterRole, rateeRole, rateeName, score, goodTags, badTags, comment, isPublic }
 */
export function submitRating(payload = {}) {
  if (USE_MOCK) {
    // 把评价挂到对应交接单并持久化（供后续信用展示）
    const rec = { id: 'r_' + Date.now(), ...payload, createdAt: Date.now() }
    const h = handovers.find(x => x.id === payload.handoverId)
    if (h) { h.rating = rec; saveDB() }
    return Promise.resolve({ code: 0, message: 'ok', data: rec })
  }
  // TODO: 真后端 POST /api/handovers/:id/rating
  return request({ url: '/handovers/' + (payload.handoverId || '') + '/rating', method: 'POST', data: payload })
}
