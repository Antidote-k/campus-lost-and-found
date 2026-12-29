// 消息中心（Mock 层）
// 消息闭环：会话分组 → 消息列表 → 消息详情
import { request, USE_MOCK } from '../utils/request'
import { messages, saveDB } from './mockDB'

const TYPE_LABEL = {
  system: '系统通知',
  activity: '活动通知',
  claim: '认领通知',
  match: '匹配通知'
}
const TYPE_EMOJI = {
  system: '⚙️',
  activity: '🎉',
  claim: '✅',
  match: '🎯'
}

/** 获取会话分组（按 type 聚合，含未读数与最新一条） */
export function getGroups() {
  if (USE_MOCK) {
    const map = {}
    messages.forEach(m => {
      if (!map[m.type]) {
        map[m.type] = { type: m.type, label: TYPE_LABEL[m.type], emoji: TYPE_EMOJI[m.type], items: [], unread: 0 }
      }
      map[m.type].items.push(m)
      if (m.unread) map[m.type].unread += 1
    })
    const list = Object.values(map).map(g => {
      const sorted = [...g.items].sort((a, b) => b.id.localeCompare(a.id))
      return { type: g.type, label: g.label, emoji: g.emoji, unread: g.unread, latest: sorted[0] }
    })
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/messages/groups', method: 'GET' })
}

/** 按类型获取消息列表 */
export function getListByType(type) {
  if (USE_MOCK) {
    const list = messages
      .filter(m => m.type === type)
      .sort((a, b) => b.id.localeCompare(a.id))
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/messages', method: 'GET', data: { type } })
}

/** 消息详情（读后标记已读） */
export function getDetail(id) {
  if (USE_MOCK) {
    const m = messages.find(x => x.id === id) || null
    if (m) m.unread = false
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: m })
  }
  return request({ url: '/messages/' + id, method: 'GET' })
}

/** 未读总数（供 TabBar 角标） */
export function getUnreadCount() {
  if (USE_MOCK) {
    return Promise.resolve({ code: 0, message: 'ok', data: { total: messages.filter(m => m.unread).length } })
  }
  return request({ url: '/messages/unread', method: 'GET' })
}

/** 标记单条已读 */
export function markRead(id) {
  if (USE_MOCK) {
    const m = messages.find(x => x.id === id)
    if (m) m.unread = false
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok' })
  }
  return request({ url: '/messages/' + id + '/read', method: 'POST' })
}

/** 全部标记已读 */
export function markAllRead() {
  if (USE_MOCK) {
    messages.forEach(m => { m.unread = false })
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok' })
  }
  return request({ url: '/messages/read-all', method: 'POST' })
}
