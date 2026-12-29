// 统一网络请求封装
// 当前 USE_MOCK = true：所有接口走 Mock，前端可完整验证数据流，无需后端。
// 接真实后端时：把 USE_MOCK 改为 false，并把 BASE_URL 填成你的接口域名即可。

import { STORAGE_KEYS } from '../constants/storageKeys.js'

export const USE_MOCK = true

// 生产环境强制 HTTPS，开发环境可通过环境变量覆盖
const BASE_URL = (() => {
  // 优先从环境变量读取（HBuilderX/Vite 支持 import.meta.env）
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE) {
      return import.meta.env.VITE_API_BASE
    }
  } catch (e) { console.warn('[request] op failed:', e) }
  // 默认地址：生产环境应改为真实域名 + HTTPS
  return 'https://localhost:3000/api'
})()

/**
 * 统一请求方法（Promise 化 uni.request）
 * @param {Object} options { url, method, data, header }
 * @returns {Promise<Object>} 后端返回的 res.data
 */
export function request({ url, method = 'GET', data = {}, header = {} }) {
  return new Promise((resolve, reject) => {
    if (USE_MOCK) {
      // Mock 模式下不应走到这里（接口层应已直接返回数据）；降级返回空数据避免报错
      console.warn('[request] Mock 模式下不应调用 request，请检查 api 层：', url)
      resolve({ code: -1, message: 'ok', data: null })
      return
    }
    uni.request({
      url: BASE_URL + url,
      method,
      data,
      timeout: 15000,
      header: {
        'Content-Type': 'application/json',
        'Authorization': uni.getStorageSync(STORAGE_KEYS.TOKEN) ? 'Bearer ' + uni.getStorageSync(STORAGE_KEYS.TOKEN) : '',
        ...header
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          // token 失效：清理登录态并跳回登录页
          uni.removeStorageSync(STORAGE_KEYS.TOKEN)
          uni.removeStorageSync(STORAGE_KEYS.USER)
          uni.showToast({ title: '登录已失效，请重新登录', icon: 'none' })
          uni.reLaunch({ url: '/pages/login/login' })
          reject(res)
        } else {
          const msg = (res.data && res.data.message) || '请求失败'
          uni.showToast({ title: msg, icon: 'none' })
          reject(res)
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络异常，请检查连接', icon: 'none' })
        reject(err)
      }
    })
  })
}
