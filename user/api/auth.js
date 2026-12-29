import { request, USE_MOCK } from '../utils/request'
import {
  findByPhone, findByUsername, createAccount, updateAccount,
  verifyPassword, makeToken, accountToUserInfo,
  issueSmsCode, verifySmsCode, clearSmsCode
} from '../utils/localAccounts'

// ============ 认证相关接口 ============
// Mock 模式（USE_MOCK=true）：使用本地真实账户库（utils/localAccounts.js，Storage 持久化）。
// 注册/登录/验证码/密码重置全部真实读写本地账户数据；无真实短信通道，
// 验证码通过弹窗展示给用户（本地演示模式）。
// 接真后端：USE_MOCK 改为 false，下方各函数走 request。

// 生成登录会话
function sessionOf (acc) {
  return { token: makeToken(acc.id), userInfo: accountToUserInfo(acc) }
}

// 本地演示模式：无真实短信通道，弹窗展示验证码
function showLocalCode (code) {
  uni.showModal({
    title: '本地演示验证码',
    content: '您的验证码是 ' + code + '（5 分钟内有效）',
    showCancel: false,
    confirmText: '知道了'
  })
}

/** 发送短信验证码 */
export function sendSmsCode(phone) {
  if (USE_MOCK) {
    if (!/^1\d{10}$/.test(String(phone))) {
      return Promise.resolve({ code: 400, message: '手机号格式不正确' })
    }
    const c = issueSmsCode(phone)
    showLocalCode(c)
    return Promise.resolve({ code: 0, message: '验证码已发送', data: { sent: true } })
  }
  return request({ url: '/auth/sms-code', method: 'POST', data: { phone } })
}

/** 校验用户名是否可用 */
export function checkUsername(username) {
  if (USE_MOCK) {
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(String(username || ''))) {
      return Promise.resolve({ code: 400, message: '用户名格式不正确', data: { available: false } })
    }
    const exists = !!findByUsername(username)
    return Promise.resolve({
      code: 0,
      message: exists ? '该用户名已被使用' : '可用',
      data: { available: !exists }
    })
  }
  return request({ url: '/auth/check-username', method: 'GET', data: { username } })
}

/** 验证码登录（首次登录需传 username，后端返 isNewUser） */
export function loginByCode({ phone, code, username }) {
  if (USE_MOCK) {
    if (!verifySmsCode(phone, code)) {
      return Promise.resolve({ code: 401, message: '验证码错误或已过期' })
    }
    let acc = findByPhone(phone)
    let isNewUser = false
    if (!acc) {
      if (!username) {
        // 首次登录：需要设置用户名（login 页据此弹出用户名设置）
        return Promise.resolve({ code: 0, message: '首次登录', data: { needUsername: true } })
      }
      if (findByUsername(username)) {
        return Promise.resolve({ code: 409, message: '该用户名已被使用' })
      }
      acc = createAccount({ phone, username })
      isNewUser = true
    }
    clearSmsCode(phone)
    return Promise.resolve({ code: 0, message: '登录成功', data: { ...sessionOf(acc), isNewUser } })
  }
  return request({ url: '/auth/login/code', method: 'POST', data: { phone, code, username } })
}

/** 用户名 + 密码登录 */
export function loginByPassword({ username, password }) {
  if (USE_MOCK) {
    const acc = findByUsername(username)
    if (!acc) {
      return Promise.resolve({ code: 404, message: '用户名不存在' })
    }
    if (!acc.passwordHash) {
      return Promise.resolve({ code: 400, message: '该账户未设置密码，请使用验证码登录' })
    }
    if (!verifyPassword(acc, password)) {
      return Promise.resolve({ code: 401, message: '密码错误' })
    }
    return Promise.resolve({ code: 0, message: '登录成功', data: sessionOf(acc) })
  }
  return request({ url: '/auth/login/password', method: 'POST', data: { username, password } })
}

/** 验证码登录后设置密码（可选，给首次登录用户设置以便后续用密码登录） */
export function setPassword({ phone, code, password }) {
  if (USE_MOCK) {
    if (!verifySmsCode(phone, code)) {
      return Promise.resolve({ code: 401, message: '验证码错误或已过期' })
    }
    const acc = findByPhone(phone)
    if (!acc) {
      return Promise.resolve({ code: 404, message: '账户不存在' })
    }
    updateAccount(acc.id, { password })
    clearSmsCode(phone)
    return Promise.resolve({ code: 0, message: '密码设置成功' })
  }
  return request({ url: '/auth/set-password', method: 'POST', data: { phone, code, password } })
}

/** 微信一键登录（本地模式不可用，需真实后端与微信开放能力） */
export function wechatLogin() {
  if (USE_MOCK) {
    return Promise.resolve({ code: 501, message: '微信登录需接入真实后端，本地暂不可用' })
  }
  // TODO: 真实微信登录：先 uni.login 拿 code，再 post 到后端换取 token
  return request({ url: '/auth/login/wechat', method: 'POST', data: {} })
}

/** 注册（手机号+验证码+基本信息，可选密码） */
export function register({ phone, code, username, password, nickname, school, studentId }) {
  if (USE_MOCK) {
    if (!verifySmsCode(phone, code)) {
      return Promise.resolve({ code: 401, message: '验证码错误或已过期' })
    }
    if (findByPhone(phone)) {
      return Promise.resolve({ code: 409, message: '该手机号已注册，请直接登录' })
    }
    const uname = username || ('u_' + String(phone).slice(-8))
    if (findByUsername(uname)) {
      return Promise.resolve({ code: 409, message: '用户名已被占用' })
    }
    const acc = createAccount({ phone, username: uname, password, nickname, school, studentId })
    clearSmsCode(phone)
    return Promise.resolve({ code: 0, message: '注册成功', data: sessionOf(acc) })
  }
  return request({ url: '/auth/register', method: 'POST', data: { phone, code, username, nickname, school, studentId } })
}

/** 忘记密码：手机号+验证码重置密码 */
export function resetPassword({ phone, code, password }) {
  if (USE_MOCK) {
    if (!verifySmsCode(phone, code)) {
      return Promise.resolve({ code: 401, message: '验证码错误或已过期' })
    }
    const acc = findByPhone(phone)
    if (!acc) {
      return Promise.resolve({ code: 404, message: '该手机号未注册' })
    }
    updateAccount(acc.id, { password })
    clearSmsCode(phone)
    return Promise.resolve({ code: 0, message: '密码已重置' })
  }
  return request({ url: '/auth/reset-password', method: 'POST', data: { phone, code, password } })
}
