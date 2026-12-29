// 申诉（Mock 层）
// 申诉闭环：列表 → 提交 → 详情
import { request, USE_MOCK } from '../utils/request'
import { disputes, nextDisputeId, saveDB } from './mockDB'

/** 申诉列表（按时间倒序） */
export function getList() {
  if (USE_MOCK) {
    const list = [...disputes].sort((a, b) => b.createdAt - a.createdAt)
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/disputes', method: 'GET' })
}

/** 申诉详情 */
export function getDetail(id) {
  if (USE_MOCK) {
    const d = disputes.find(x => x.id === id) || null
    return Promise.resolve({ code: 0, message: 'ok', data: d })
  }
  return request({ url: '/disputes/' + id, method: 'GET' })
}

/**
 * 提交申诉
 * @param {{ title, type, desc }} payload
 */
export function submit(payload = {}) {
  if (USE_MOCK) {
    const d = {
      id: nextDisputeId(),
      title: payload.title || '未命名申诉',
      type: payload.type || '其他',
      status: 'pending',
      createdAt: Date.now(),
      desc: payload.desc || '',
      reply: ''
    }
    disputes.unshift(d)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: d })
  }
  return request({ url: '/disputes', method: 'POST', data: payload })
}

/** 撤销申诉（状态置为 cancelled，附撤销说明） */
export function revoke(id) {
  if (USE_MOCK) {
    const d = disputes.find(x => x.id === id)
    if (!d) return Promise.resolve({ code: 404, message: '申诉不存在', data: null })
    d.status = 'cancelled'
    d.reply = '申诉已由用户撤销'
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: d })
  }
  return request({ url: '/disputes/' + id + '/revoke', method: 'POST' })
}
