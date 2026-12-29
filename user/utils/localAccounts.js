// 本地账户库（真实账户体系，Storage 持久化）
// 说明：
// - 账户数据存于 Storage key: STORAGE_KEYS.ACCOUNTS（数组）
// - 短信验证码存于 Storage key: STORAGE_KEYS.SMS_CODES（{ phone: { code, expire } }）
// - 本地演示模式下无法真发短信，验证码会通过弹窗展示给用户（仅本地模式）
// - 密码不明文存储，使用 sha256 加盐哈希

import { sha256Hash, secureRandom, secureNumericCode } from './common.js'
import { STORAGE_KEYS } from '../constants/storageKeys.js'

const ACCOUNTS_KEY = STORAGE_KEYS.ACCOUNTS
const SMS_KEY = STORAGE_KEYS.SMS_CODES
const CODE_TTL = 5 * 60 * 1000 // 验证码 5 分钟有效

// 账户可更新属性白名单
const ACCOUNT_UPDATABLE = new Set(['nickname', 'avatar', 'isMember', 'memberExpire', 'points', 'school', 'studentId', 'phone', 'username'])

// ---------- 账户读写 ----------
export function getAccounts () {
  try { return uni.getStorageSync(ACCOUNTS_KEY) || [] } catch (e) { console.error('[localAccounts] getAccounts failed:', e); return [] }
}
export function saveAccounts (list) {
  try { uni.setStorageSync(ACCOUNTS_KEY, list) } catch (e) { console.error('[localAccounts] saveAccounts failed:', e) }
}
export function findByPhone (phone) {
  return getAccounts().find(a => a.phone === phone) || null
}
export function findByUsername (username) {
  return getAccounts().find(a => a.username === username) || null
}

// ---------- 密码加盐哈希 ----------
export async function hashPassword (phone, password) {
  const salt = 'campus_salt_' + phone
  return sha256Hash(password, salt)
}
export async function verifyPassword (account, password) {
  const hash = await hashPassword(account.phone, password)
  return hash === account.passwordHash
}

// ---------- 创建账户 ----------
export async function createAccount ({ phone, username, password, nickname, school, studentId }) {
  const accounts = getAccounts()
  const passwordHash = password ? await hashPassword(phone, password) : ''
  const acc = {
    id: 'u_' + Date.now().toString(36) + secureRandom(4),
    phone: phone || '',
    username: username || '',
    passwordHash,
    nickname: nickname || username || '校园小伙伴',
    school: school || '',
    studentId: studentId || '',
    avatar: '',
    isMember: false,
    memberExpire: '',
    points: 0,
    createdAt: Date.now()
  }
  accounts.push(acc)
  saveAccounts(accounts)
  return acc
}

// ---------- 更新账户 ----------
export async function updateAccount (id, patch) {
  const accounts = getAccounts()
  const acc = accounts.find(a => a.id === id)
  if (!acc) return null
  // 仅允许白名单内属性更新
  for (const key of Object.keys(patch)) {
    if (ACCOUNT_UPDATABLE.has(key)) {
      acc[key] = patch[key]
    }
  }
  if (patch.password !== undefined) {
    acc.passwordHash = patch.password ? await hashPassword(acc.phone, patch.password) : acc.passwordHash
    delete acc.password
  }
  saveAccounts(accounts)
  return acc
}

// ---------- 会话（token ↔ 账户） ----------
export function makeToken (accountId) {
  return 'local_' + accountId + '_' + secureRandom(16)
}
export function accountToUserInfo (acc) {
  return {
    id: acc.id,
    username: acc.username,
    nickname: acc.nickname,
    avatar: acc.avatar,
    phone: acc.phone,
    studentId: acc.studentId,
    school: acc.school,
    isMember: !!acc.isMember,
    memberExpire: acc.memberExpire || '',
    points: acc.points || 0
  }
}
export function accountFromToken (token) {
  if (!token || !token.startsWith('local_')) return null
  // token 格式: local_{accountId}_{random16}
  const parts = token.split('_')
  if (parts.length < 3) return null
  const id = parts.slice(1, -1).join('_')
  return getAccounts().find(a => a.id === id) || null
}

// ---------- 短信验证码（本地模拟：生成真实随机码并暂存，弹窗展示） ----------
export function issueSmsCode (phone) {
  const code = secureNumericCode(6)
  let map = {}
  try { map = uni.getStorageSync(SMS_KEY) || {} } catch (e) { console.error('[localAccounts] issueSmsCode read failed:', e) }
  map[phone] = { code, expire: Date.now() + CODE_TTL }
  try { uni.setStorageSync(SMS_KEY, map) } catch (e) { console.error('[localAccounts] issueSmsCode write failed:', e) }
  return code
}
export function verifySmsCode (phone, code) {
  let map = {}
  try { map = uni.getStorageSync(SMS_KEY) || {} } catch (e) { console.error('[localAccounts] verifySmsCode read failed:', e) }
  const rec = map[phone]
  if (!rec) return false
  if (Date.now() > rec.expire) return false
  if (rec.code === String(code)) {
    clearSmsCode(phone)  // 验证成功后立即清除，防重放
    return true
  }
  return false
}
export function clearSmsCode (phone) {
  let map = {}
  try { map = uni.getStorageSync(SMS_KEY) || {} } catch (e) { console.error('[localAccounts] clearSmsCode read failed:', e) }
  delete map[phone]
  try { uni.setStorageSync(SMS_KEY, map) } catch (e) { console.error('[localAccounts] clearSmsCode write failed:', e) }
}
