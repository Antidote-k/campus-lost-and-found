import { request, USE_MOCK } from '../utils/request'
import { pool, saveDB } from './mockDB'

// ============ 公共待认领池接口 ============
// Mock 模式：直接返回 pool 中 status==='in_pool' 的物品；接真后端时去掉 if(USE_MOCK) 分支。

/** 列表：支持分类筛选 / 排序 / 搜索 */
export function getList({ category = '全部', sort = '最新上传', keyword = '' } = {}) {
  if (USE_MOCK) {
    let list = pool.filter((i) => i.status === 'in_pool')
    if (category && category !== '全部') {
      list = list.filter((i) => i.category === category)
    }
    if (keyword) {
      list = list.filter(
        (i) => i.name.includes(keyword) || (i.tags || []).some((t) => t.text.includes(keyword))
      )
    }
    if (sort === '最多浏览') {
      list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0))
    } else if (sort === '距离最近') {
      list = [...list].sort((a, b) => (a.distance || 0) - (b.distance || 0))
    } else {
      // 最新上传
      list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    }
    return Promise.resolve({ code: 0, message: 'ok', data: list })
  }
  return request({ url: '/public-pool', method: 'GET', data: { category, sort, keyword } })
}

/** 详情 */
export function getDetail(id) {
  if (USE_MOCK) {
    const item = pool.find((i) => i.id === id) || null
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: `/public-pool/${id}`, method: 'GET' })
}

/** 更新池内物品的失主痕迹描述（自证环节写入，参与语义匹配） */
export function updateTraceDesc(id, desc) {
  if (USE_MOCK) {
    const item = pool.find((i) => i.id === id)
    if (!item) return Promise.resolve({ code: 404, message: '物品不存在', data: null })
    item.traceDesc = desc
    saveDB()
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: '/public-pool/' + id + '/trace', method: 'POST', data: { desc } })
}

/** 筛选选项（分类 + 地点），供筛选页使用 */
export function getFilters() {
  if (USE_MOCK) {
    const categories = [...new Set(pool.map((i) => i.category))]
    const locations = [...new Set(pool.map((i) => i.place))]
    return Promise.resolve({ code: 0, message: 'ok', data: { categories, locations } })
  }
  return request({ url: '/public-pool/filters', method: 'GET' })
}
