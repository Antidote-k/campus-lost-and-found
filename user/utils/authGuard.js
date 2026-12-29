import { USE_MOCK } from './request'
import { userStore } from '../store/user'

// ============ 登录守卫 ============
// USE_MOCK=true（演示模式）：不强制登录，Mock 数据可直接浏览。
// USE_MOCK=false（真实后端模式）：未登录则引导登录页。
//
// authGuard 与 request.js 的分工：
//   - authGuard：页面跳转前的预检（页面 onLoad/onShow 开头调用），主动拦截未登录访问
//   - request.js：接口返回 401 后的被动处理（token 过期/失效时清理登录态并重定向）
//
// 用法（页面 onLoad / onShow 开头）：
//   if (!requireLogin()) return

export function requireLogin() {
  if (USE_MOCK) return true
  if (userStore.isLoggedIn.value) return true
  uni.showToast({ title: '请先登录', icon: 'none' })
  uni.navigateTo({ url: '/pages/login/login' })
  return false
}
