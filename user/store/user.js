import { reactive, computed } from 'vue'
import { STORAGE_KEYS } from '../constants/storageKeys.js'

// 全局用户登录态（与 nav.js 一致的简单 reactive module 模式，零依赖）
// 数据持久化在本地 Storage，APP 冷启动自动恢复登录态。

const TOKEN_KEY = STORAGE_KEYS.TOKEN
const USER_KEY = STORAGE_KEYS.USER
// 限频/额度持久化：刷新或冷启动后不重置（防冒领限频与免费登记额度必须跨会话生效）
const CLAIM_STAT_KEY = STORAGE_KEYS.CLAIM_STAT

// —— 登记物品额度（免费用户上限，会员不限量）——
export const REGISTER_FREE_LIMIT = 5

function loadToken() {
  try { return uni.getStorageSync(TOKEN_KEY) || '' } catch (e) { console.error('[userStore] loadToken failed:', e); return '' }
}
function loadUser() {
  try { return uni.getStorageSync(USER_KEY) || null } catch (e) { console.error('[userStore] loadUser failed:', e); return null }
}
function loadClaimStat() {
  try {
    const v = uni.getStorageSync(CLAIM_STAT_KEY)
    if (v && typeof v === 'object' && !Array.isArray(v)) return v
    return { claimUsedToday: 0, claimDate: '', registeredCount: 0 }
  } catch (e) {
    console.error('[userStore] loadClaimStat failed:', e)
    return { claimUsedToday: 0, claimDate: '', registeredCount: 0 }
  }
}
function saveClaimStat() {
  try {
    uni.setStorageSync(CLAIM_STAT_KEY, {
      claimUsedToday: state.claimUsedToday,
      claimDate: state.claimDate,
      registeredCount: state.registeredCount
    })
  } catch (e) { console.error('[userStore] saveClaimStat failed:', e) }
}
const _claimStat = loadClaimStat()

const state = reactive({
  token: loadToken(),
  userInfo: loadUser(),
  // 认领限频（防冒领）：所有用户统一上限，跨日自动重置
  claimUsedToday: _claimStat.claimUsedToday || 0,
  claimDate: _claimStat.claimDate || '',
  // 登记物品计数（从后端 stats 接口动态获取，冷启动初始化为 0）
  registeredCount: _claimStat.registeredCount || 0
})

// 派生状态
const isLoggedIn = computed(() => !!state.token)
const isMember = computed(() => !!(state.userInfo && state.userInfo.isMember))

// —— 认领频率限制（防冒领，不区分会员/免费，v3 规范衍生）——
// 如需改为会员更高额度，把这里改成基于 isMember 的分档即可。
export const CLAIM_DAILY_LIMIT = 3

function todayStr() {
  const d = new Date()
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
// 跨日则重置计数
function ensureClaimDay() {
  const t = todayStr()
  if (state.claimDate !== t) {
    state.claimDate = t
    state.claimUsedToday = 0
    saveClaimStat()
  }
}
// 剩余可认领次数
function claimRemaining() {
  ensureClaimDay()
  return Math.max(0, CLAIM_DAILY_LIMIT - state.claimUsedToday)
}
// 消费一次认领额度（成功认领后调用），返回剩余次数
function consumeClaim() {
  ensureClaimDay()
  if (state.claimUsedToday < CLAIM_DAILY_LIMIT) state.claimUsedToday++
  saveClaimStat()
  return claimRemaining()
}

// —— 登记物品额度（免费用户上限 5 件，会员不限量）——
// 剩余可登记件数（会员返回 Infinity 表示不限量）
function registeredRemaining() {
  if (isMember.value) return Infinity
  return Math.max(0, REGISTER_FREE_LIMIT - state.registeredCount)
}
// 是否已达到免费用户登记上限
function isRegistrationFull() {
  return registeredRemaining() <= 0
}
// 更新登记计数（登记成功/删除登记后调用）
function setRegisteredCount(n) {
  state.registeredCount = Math.max(0, n | 0)
  saveClaimStat()
}
// 会员是否临近到期（有到期日且 < 7 天）—— 供 ai-monitor 等页面使用
const memberExpiringSoon = computed(() => {
  const exp = state.userInfo && state.userInfo.memberExpire
  if (!exp) return false
  // iOS Safari 不支持 YYYY-MM-DD 格式，需替换为 / 分隔
  const t = new Date(exp.replace(/-/g, '/')).getTime()
  if (isNaN(t)) return false
  const diff = t - Date.now()
  return diff > 0 && diff < 7 * 24 * 3600 * 1000
})

// 写入登录态并持久化
function setAuth({ token, userInfo }) {
  state.token = token || ''
  state.userInfo = userInfo || null
  try {
    uni.setStorageSync(TOKEN_KEY, state.token)
    if (userInfo) uni.setStorageSync(USER_KEY, userInfo)
    else uni.removeStorageSync(USER_KEY)
  } catch (e) { console.error('[userStore] setAuth failed:', e) }
}

// 更新用户信息（如积分变动、昵称修改）
function updateUser(patch) {
  if (!state.userInfo) return
  state.userInfo = { ...state.userInfo, ...patch }
  try { uni.setStorageSync(USER_KEY, state.userInfo) } catch (e) { console.error('[userStore] updateUser failed:', e) }
}

// 退出登录
function logout() {
  state.token = ''
  state.userInfo = null
  state.claimUsedToday = 0
  state.claimDate = ''
  state.registeredCount = 0
  try {
    uni.removeStorageSync(TOKEN_KEY)
    uni.removeStorageSync(USER_KEY)
    uni.removeStorageSync(CLAIM_STAT_KEY)
  } catch (e) { console.error('[userStore] logout failed:', e) }
}

export const userStore = {
  state,
  isLoggedIn,
  isMember,
  memberExpiringSoon,
  setAuth,
  updateUser,
  logout,
  claimRemaining,
  consumeClaim,
  registeredRemaining,
  isRegistrationFull,
  setRegisteredCount
}

// 兼容部分页面按 Pinia 习惯使用的 useUserStore 写法
export function useUserStore () {
  return userStore
}
