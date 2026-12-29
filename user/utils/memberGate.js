import { userStore } from '../store/user'
import { TAB_PAGES } from '../constants/storageKeys.js'

// ============ 全局会员门控 + 认领限频工具 ============
// 设计原则（对齐 v3 双闭环规范 + 用户决策）：
// 1) 会员是「主动 AI 匹配」闭环的付费门槛，但绝不挡「免费浏览公共池」闭环。
// 2) 认领对所有用户统一限频（防冒领），不区分会员/免费 —— 不是付费墙。
// 3) 拦截页 C09e（membership-guide）统一承接「非会员触发会员能力」的落点。

function isTabRoute (route) {
  return TAB_PAGES.indexOf(route.replace(/^\//, '')) !== -1
}

function currentRoute () {
  const pages = getCurrentPages()
  return pages.length ? '/' + pages[pages.length - 1].route : '/pages/home/home'
}

function buildGateUrl (parent, mode) {
  let url = '/pages/membership-guide/membership-guide?parent=' + encodeURIComponent(parent || '')
  if (mode) url += '&mode=' + mode
  return url
}

// 打开会员拦截页（C09e）。parent 为「暂不需要」的返回落点；省略则取当前页。
export function openMemberGate (parent) {
  const target = parent || currentRoute()
  const url = buildGateUrl(target)
  uni.navigateTo({
    url,
    fail: (e) => console.error('[memberGate] openMemberGate nav failed:', e)
  })
}

// 会员门控。
//   - 已是会员：返回 true，调用方可继续执行。
//   - 非会员：打开拦截页并返回 false。
// parent：返回落点（默认当前页）。
// mode：'push'（navigateTo，用于按钮/动作拦截，保留来源页在栈中）| 'replace'（redirectTo，用于页面 onLoad 拦截，替换自身）。
export function requireMember (parent, mode = 'push') {
  if (userStore.isMember.value) return true
  const target = parent || currentRoute()
  const url = buildGateUrl(target, mode)
  if (mode === 'replace') {
    uni.redirectTo({
      url,
      fail: (e) => console.error('[memberGate] requireMember redirect failed:', e)
    })
  } else {
    uni.navigateTo({
      url,
      fail: (e) => console.error('[memberGate] requireMember nav failed:', e)
    })
  }
  return false
}

// 拦截页「暂不需要」：依据 mode 安全返回。
//  - push 模式：拦截页压在来源页之上，直接 navigateBack 回到来源（不会产生重复页）。
//  - replace 模式：来源页已被替换，需落到 parent（tab 用 switchTab，非 tab 用 redirectTo）。
export function resolveGateBack (parent, mode) {
  if (mode === 'push') {
    const pages = getCurrentPages()
    if (pages.length > 1) { uni.navigateBack(); return }
  }
  const target = parent || currentRoute()
  if (isTabRoute(target)) uni.switchTab({ url: target })
  else uni.redirectTo({ url: target })
}

// 认领剩余次数（防冒领统一限频，所有用户共享上限）。返回 0 表示今日已用尽。
export function getClaimQuotaRemaining () {
  return userStore.claimRemaining()
}

// 向后兼容别名（旧名称）
export const requireClaimQuota = getClaimQuotaRemaining

// ============ 登记物品额度门控（免费 5 件 / 会员不限量） ============
// 登记物品是认领的前置条件——用户必须先登记丢失物品才能发起认领。
// 免费用户最多登记 REGISTER_FREE_LIMIT(5) 件，会员不限量。
//
// requireRegistrationQuota(parent, mode)
//   - 未满额：返回 true，调用方可继续。
//   - 已满额（免费用户）：打开 C09e 拦截页引导升级，返回 false。
//   - 会员始终返回 true（不限量）。
// 用法与 requireMember 一致，支持 push/replace 模式。
export function requireRegistrationQuota (parent, mode = 'push') {
  if (userStore.isMember.value) return true
  if (!userStore.isRegistrationFull()) return true
  // 免费用户已满 5 件 → 引导升级
  const target = parent || currentRoute()
  const url = buildGateUrl(target, mode)
  if (mode === 'replace') {
    uni.redirectTo({
      url,
      fail: (e) => console.error('[memberGate] requireRegistrationQuota redirect failed:', e)
    })
  } else {
    uni.navigateTo({
      url,
      fail: (e) => console.error('[memberGate] requireRegistrationQuota nav failed:', e)
    })
  }
  return false
}
