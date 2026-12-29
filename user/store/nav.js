import { ref, readonly } from 'vue'
import { TAB_PAGES } from '../constants/storageKeys.js'

export { TAB_PAGES }

/**
 * 安装导航垫片：
 * - 拦截 uni.navigateTo，当目标为 TabBar 页时自动重定向为 uni.switchTab
 *   （uni-app 规则：TabBar 页面不能通过 navigateTo 打开）
 * - 同时拦截 reLaunch 到 TabBar 页（允许但统一走 switchTab 更干净）
 */
export function installNavShim() {
  if (uni.navigateTo.__campus_patched) return
  uni.navigateTo.__campus_patched = true

  const _navigateTo = uni.navigateTo
  uni.navigateTo = function(options) {
    const raw = (options && options.url || '')
    const url = raw.split('?')[0]
    if (TAB_PAGES.includes(url.replace(/^\//, ''))) {
      if (raw.includes('?')) console.warn('[nav-shim] switchTab 不支持携带参数，已丢弃：', raw)
      return uni.switchTab({
        url,
        success: options && options.success,
        fail: options && options.fail,
        complete: options && options.complete
      })
    }
    return _navigateTo.call(this, options)
  }

  // 也对 reLaunch 做同样的重定向（避免页面栈累积）
  const _reLaunch = uni.reLaunch
  uni.reLaunch = function(options) {
    const url = (options && options.url || '').split('?')[0]
    if (TAB_PAGES.includes(url.replace(/^\//, ''))) {
      return uni.switchTab({ url })
    }
    return _reLaunch.call(this, options)
  }
}

// 是否可返回：页面栈深度 > 1 时显示返回按钮
const _canBack = ref(false)

/** 只读的可返回状态 */
export const canBack = readonly(_canBack)

/** 手动更新 canBack 状态 */
export function setCanBack(v) {
  _canBack.value = !!v
}

export function refreshCanBack() {
  try {
    const pages = getCurrentPages()
    _canBack.value = Array.isArray(pages) && pages.length > 1
  } catch (e) {
    _canBack.value = false
  }
}

// 拦截所有路由方法，在栈变化后刷新"可返回"状态
export function setupNavGuard() {
  installNavShim()
  const methods = ['navigateTo', 'redirectTo', 'navigateBack', 'reLaunch', 'switchTab']
  methods.forEach((m) => {
    if (typeof uni[m] === 'function') {
      uni.addInterceptor(m, {
        complete() { refreshCanBack() }
      })
    }
  })
  refreshCanBack()
}
