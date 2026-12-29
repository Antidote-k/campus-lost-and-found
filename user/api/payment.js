// 会员支付（Mock 层）
// 会员支付闭环：选套餐 → 确认支付 → 结果
import { request, USE_MOCK } from '../utils/request'
import { plans, orders, nextOrderId, saveDB } from './mockDB'

/** 获取会员套餐列表 */
export function getPlans() {
  if (USE_MOCK) {
    return Promise.resolve({ code: 0, message: 'ok', data: plans })
  }
  // TODO: 真后端 GET /api/membership/plans
  return request({ url: '/membership/plans', method: 'GET' })
}

/**
 * 创建订单并模拟支付成功
 * @param {{ planId: string, payMethod?: string }} payload
 * @returns {Promise} data: 订单
 */
export function createOrder(payload = {}) {
  if (USE_MOCK) {
    const plan = plans.find(p => p.id === payload.planId)
    if (!plan) return Promise.resolve({ code: 404, message: '套餐不存在', data: null })
    const order = {
      id: nextOrderId(),
      planId: plan.id,
      planName: plan.name,
      period: plan.period,
      amount: plan.price,
      payMethod: payload.payMethod || 'wechat',
      status: 'paid',
      createdAt: Date.now()
    }
    orders.unshift(order)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: order })
  }
  // TODO: 真后端 POST /api/orders  + 微信支付
  return request({ url: '/orders', method: 'POST', data: payload })
}

/** 获取我的订单列表 */
export function getOrders() {
  if (USE_MOCK) return Promise.resolve({ code: 0, message: 'ok', data: orders })
  return request({ url: '/orders', method: 'GET' })
}
