// 积分商城（Mock 层）
// 积分闭环：商品列表 → 兑换 → 记录
import { request, USE_MOCK } from '../utils/request'
import { pointsGoods, pointsHistory, pointsState, nextPointsHistoryId, deductPoints, saveDB } from './mockDB'

/** 积分商品列表 */
export function getGoods() {
  if (USE_MOCK) return Promise.resolve({ code: 0, message: 'ok', data: pointsGoods })
  return request({ url: '/points/goods', method: 'GET' })
}

/** 当前积分余额 */
export function getBalance() {
  if (USE_MOCK) return Promise.resolve({ code: 0, message: 'ok', data: { balance: pointsState.balance } })
  return request({ url: '/points/balance', method: 'GET' })
}

/** 兑换记录 */
export function getHistory() {
  if (USE_MOCK) return Promise.resolve({ code: 0, message: 'ok', data: pointsHistory })
  return request({ url: '/points/history', method: 'GET' })
}

/**
 * 兑换商品（扣积分 + 减库存 + 写记录）
 * @param {string} goodsId
 */
export function exchange(goodsId) {
  if (USE_MOCK) {
    const g = pointsGoods.find(x => x.id === goodsId)
    if (!g) return Promise.resolve({ code: 404, message: '商品不存在', data: null })
    if (g.stock <= 0) return Promise.resolve({ code: 409, message: '已兑罄', data: null })
    if (pointsState.balance < g.cost) {
      return Promise.resolve({ code: 402, message: '积分不足', data: { balance: pointsState.balance } })
    }
    const balance = deductPoints(g.cost)
    g.stock -= 1
    const rec = {
      id: nextPointsHistoryId(),
      goodsId: g.id,
      name: g.name,
      emoji: g.emoji,
      cost: g.cost,
      createdAt: Date.now()
    }
    pointsHistory.unshift(rec)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: { record: rec, balance } })
  }
  return request({ url: '/points/exchange', method: 'POST', data: { goodsId } })
}
