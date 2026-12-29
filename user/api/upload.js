import { request, USE_MOCK } from '../utils/request'
import { pool, nextUploadId, saveDB, pushMessage } from './mockDB'
import { formatNow } from '../utils/common'

// ============ 拾取上传接口 ============
// Mock 模式：直接把新物品 unshift 进共享 pool（status 置 in_pool 模拟自动审核通过），
// 因此「公共池」列表与「我的上传记录」都能立即看到它。接真后端时去掉 if(USE_MOCK) 分支。

/**
 * 创建拾取上传
 * @param {Object} payload { name, emoji, category, location, tags, attrs, desc }
 */
export function createUpload(payload = {}) {
  if (USE_MOCK) {
    const id = nextUploadId()
    const item = {
      id,
      name: payload.name || '未命名物品',
      emoji: payload.emoji || '📦',
      category: payload.category || '其他',
      bg: payload.bg || 'linear-gradient(135deg,#E8F5F4,#D1EBEA)',
      iconColor: '#0ABAB5',
      tags: payload.tags || [{ text: payload.category || '物品', cls: '' }],
      attrs: payload.attrs || (payload.tags || []).map((t) => ({ text: t.text, cls: 'tag-ai' })),
      place: payload.location || '未知地点',
      time: '刚刚',
      views: 0,
      desc: payload.desc || '我捡到并已发布到公共池',
      finder: '我',
      foundDate: formatNow(),
      similar: [],
      status: 'in_pool',
      uploadStatus: 'matching', // 新上传默认处于匹配中
      createdAt: Date.now(),
      distance: 0
    }
    pool.unshift(item)
    saveDB()
    pushMessage({ type: 'system', title: '上传成功', summary: `「${item.name}」已进入公共待认领池，AI 正在匹配失主`, content: '您上传的物品已通过审核进入公共池，有失主认领时我们会第一时间通知您。', emoji: '📦' })
    return Promise.resolve({ code: 0, message: '上传成功', data: item })
  }
  return request({ url: '/uploads', method: 'POST', data: payload })
}

/** 我的上传记录（finder === '我'），超过 30 天未被认领自动置为 expired */
export function getHistory() {
  if (USE_MOCK) {
    const EXPIRE_MS = 30 * 24 * 3600 * 1000
    const list = pool.filter((i) => i.finder === '我').map((i) => {
      const isExpired = i.status === 'in_pool' && i.uploadStatus !== 'transferred' && Date.now() - i.createdAt > EXPIRE_MS
      return { ...i, uploadStatus: isExpired ? 'expired' : i.uploadStatus }
    })
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/uploads/history', method: 'GET' })
}

/** 上传详情 */
export function getDetail(id) {
  if (USE_MOCK) {
    const item = pool.find((i) => i.id === id) || null
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: `/uploads/${id}`, method: 'GET' })
}
