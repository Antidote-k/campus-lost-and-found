// 物品注册 CRUD（Mock 层）
// 失主侧：注册物品 → 我的物品列表 → 标记丢失 → AI 监控
import { request, USE_MOCK } from '../utils/request'
import { items, nextItemId, saveDB } from './mockDB'
import { formatNow } from '../utils/common'

/** 状态筛选映射 */
const STATUS_MAP = {
  '全部': null,
  '已注册': 'registered',
  '已丢失': 'lost',
  '已匹配': 'matched',
  '已归还': 'returned'
}

/**
 * 获取失主物品列表
 * @param {{ status?: string }} opts
 */
export function getList(opts = {}) {
  if (USE_MOCK) {
    const statusKey = (opts.status || '全部')
    const filter = STATUS_MAP[statusKey]
    let list = [...items]
    if (filter) {
      list = list.filter(it => it.status === filter)
    }
    // 按创建时间倒序（最新在前）
    list.sort((a, b) => b.createdAt - a.createdAt)
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/items', method: 'GET', data: opts })
}

/**
 * 获取物品详情
 * @param {string} id
 */
export function getDetail(id) {
  if (USE_MOCK) {
    const item = items.find(it => it.id === id) || null
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: '/items/' + id, method: 'GET' })
}

/**
 * 注册新物品（入库）
 * @param {{ name, emoji, category, subCategory, brand, model, color, material, uniqueMarks, desc, tags, attrs, bg }}
 */
export function createItem(payload) {
  if (USE_MOCK) {
    const id = nextItemId()
    const now = Date.now()
    const item = {
      id,
      name: payload.name || '未命名物品',
      emoji: payload.emoji || '📦',
      category: payload.category || '其他',
      bg: payload.bg || 'linear-gradient(135deg,#E8F5F4,#D1EBEA)',
      iconColor: '#0ABAB5',
      tags: payload.tags || [],
      attrs: payload.attrs || [],
      brand: payload.brand || '',
      color: payload.color || '',
      // —— 分类体系字段（校园分类树）——
      subCategory: payload.subCategory || '',
      model: payload.model || '',
      material: payload.material || '',
      // 区分性特征：划痕/贴纸/刻字/磨损等（同类相似物品核验的决定性证据）
      uniqueMarks: payload.uniqueMarks || '',
      place: '', time: '',
      desc: payload.desc || '',
      status: 'registered',
      monitor: false,
      lostTime: '',
      lostPlace: '',
      createdAt: now,
      registeredAt: formatNow()
    }
    items.unshift(item)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: '/items', method: 'POST', data: payload })
}

/**
 * 标记丢失（状态 registered → lost，开启监控）
 * @param {string} id
 * @param {{ lostTime, lostPlace }} opts
 */
export function markLost(id, opts = {}) {
  if (USE_MOCK) {
    const item = items.find(it => it.id === id)
    if (!item) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    item.status = 'lost'
    item.monitor = true
    item.lostTime = opts.lostTime || formatNow()
    item.lostPlace = opts.lostPlace || ''
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: '/items/' + id + '/mark-lost', method: 'POST', data: opts })
}

/**
 * 删除物品（软删除）
 * @param {string} id
 */
export function deleteItem(id) {
  if (USE_MOCK) {
    const idx = items.findIndex(it => it.id === id)
    if (idx !== -1) items.splice(idx, 1)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok' })
  }
  return request({ url: '/items/' + id, method: 'DELETE' })
}

/**
 * 更新物品（编辑已注册物品）
 */
export function updateItem(id, patch = {}) {
  if (USE_MOCK) {
    const item = items.find(it => it.id === id)
    if (!item) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    const ALLOWED = ['name', 'emoji', 'category', 'subCategory', 'brand', 'model', 'color', 'material', 'uniqueMarks', 'desc', 'tags', 'attrs', 'bg', 'iconColor']
    const safe = {}
    Object.keys(patch).forEach(k => { if (ALLOWED.includes(k)) safe[k] = patch[k] })
    Object.assign(item, safe)
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: '/items/' + id, method: 'PATCH', data: patch })
}

/** 获取各状态统计 */
export function getStats() {
  if (USE_MOCK) {
    return Promise.resolve({
      code: 0, message: 'ok', data: {
        total: items.length,
        registered: items.filter(it => it.status === 'registered').length,
        lost: items.filter(it => it.status === 'lost').length,
        matched: items.filter(it => it.status === 'matched').length,
        returned: items.filter(it => it.status === 'returned').length,
        monitoring: items.filter(it => it.monitor).length
      }
    })
  }
  return request({ url: '/items/stats', method: 'GET' })
}

