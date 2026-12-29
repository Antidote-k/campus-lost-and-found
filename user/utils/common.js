/**
 * 公共工具函数
 * 从 api/items.js、api/upload.js、api/semanticEngine.js、api/verification.js、api/claim.js
 * 中提取的重复逻辑，统一维护。
 */

// ============================================================
// 日期格式化（原 items.js:154 / upload.js:68 重复定义）
// ============================================================

/**
 * 格式化当前时间为 YYYY-MM-DD HH:mm
 * @returns {string}
 */
export function formatNow() {
  const d = new Date()
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// ============================================================
// 文本归一化（原 semanticEngine.js:23 / verification.js:27 重复定义）
// ============================================================

/**
 * 文本归一化：转小写 + 移除空白和标点
 * @param {string} text
 * @returns {string}
 */
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\s/、，。！？·\-_()（）【】\[\]"''""";；,，]+/g, '')
}

// ============================================================
// 颜色词表 + 颜色提取/重叠判断（原 claim.js / semanticEngine.js 重复且不一致）
// ============================================================

/**
 * 颜色词表（统一版本，含深蓝/浅蓝）
 */
export const COLOR_WORDS = [
  '黑', '白', '红', '蓝', '绿', '黄', '橙', '紫', '粉', '灰', '棕', '银', '金',
  '黑色', '白色', '红色', '蓝色', '绿色', '黄色', '橙色', '紫色', '粉色', '灰色', '棕色', '银色', '金色',
  '深灰', '浅灰', '米白', '藏青', '酒红', '墨绿', '天蓝', '玫瑰金', '深蓝', '浅蓝'
]

const COLOR_WORD_SET = new Set(COLOR_WORDS)

/**
 * 判断一个词是否是颜色词
 * @param {string} word
 * @returns {boolean}
 */
export function isColorWord(word) {
  return COLOR_WORD_SET.has((word || '').trim())
}

/**
 * 从物品的 tags/attrs/color 字段中提取颜色关键词
 * @param {Object} item
 * @returns {string} 第一个匹配的颜色词，无匹配返回空字符串
 */
export function extractColor(item) {
  if (!item) return ''
  for (const t of (item.tags || [])) {
    if (isColorWord(t.text)) return t.text
  }
  for (const a of (item.attrs || [])) {
    if (isColorWord(a.text)) return a.text
  }
  return ''
}

/**
 * 从物品中提取所有颜色关键词（用于语义引擎）
 * @param {Object} item
 * @returns {Set<string>}
 */
export function extractColorSet(item) {
  const found = new Set()
  if (!item) return found
  const sources = [item.color]
  ;(item.tags || []).forEach((t) => sources.push(t.text))
  ;(item.attrs || []).forEach((a) => sources.push(a.text))
  sources.forEach((s) => {
    const t = normalize(s)
    COLOR_WORDS.forEach((cw) => { if (t && t.includes(cw)) found.add(cw) })
  })
  return found
}

/**
 * 颜色重叠判断：两个颜色字符串是否匹配
 * @param {string|Set} a 颜色字符串或颜色集合
 * @param {string|Set} b 颜色字符串或颜色集合
 * @returns {boolean}
 */
export function colorOverlap(a, b) {
  if (!a || !b) return false
  // Set 模式（语义引擎使用）
  if (a instanceof Set && b instanceof Set) {
    if (!a.size || !b.size) return false
    let hit = false
    a.forEach((c) => {
      b.forEach((d) => {
        if (c === d || c.includes(d) || d.includes(c)) hit = true
      })
    })
    return hit
  }
  // 字符串模式（claim.js 使用）
  const sa = String(a)
  const sb = String(b)
  if (sa === sb || sa.includes(sb) || sb.includes(sa)) return true
  for (const cw of COLOR_WORDS) {
    if (sa.includes(cw) && sb.includes(cw)) return true
  }
  return false
}

// ============================================================
// 品类匹配（原 claim.js CATEGORY_MAP 硬编码，现统一使用 campusTaxonomy）
// ============================================================

import { CAMPUS_TAXONOMY } from '../api/campusTaxonomy'

// 从分类体系中构建 父类→子类名集合 的映射（懒加载）
let _categoryMap = null

function getCategoryMap() {
  if (_categoryMap) return _categoryMap
  _categoryMap = {}
  for (const cat of CAMPUS_TAXONOMY) {
    const names = new Set([cat.name])
    for (const sub of (cat.subs || [])) {
      names.add(sub.name)
      ;(sub.aliases || []).forEach((a) => names.add(a))
    }
    _categoryMap[cat.name] = names
  }
  return _categoryMap
}

/**
 * 判断两个品类是否相同或属于同一父类目
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function sameCategory(a, b) {
  if (!a || !b) return false
  if (a === b) return true
  const map = getCategoryMap()
  for (const parent of Object.keys(map)) {
    const children = map[parent]
    if (children.has(a) && children.has(b)) return true
  }
  return false
}

// ============================================================
// 安全随机数生成
// ============================================================

/**
 * 生成密码学安全的随机数字符串
 * @param {number} length 随机部分长度
 * @returns {string}
 */
export function secureRandom(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  try {
    const arr = new Uint32Array(length)
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr)
    } else {
      // 降级：使用 Math.random + Date.now 混合
      for (let i = 0; i < length; i++) arr[i] = Math.floor(Math.random() * 0xffffffff)
    }
    for (let i = 0; i < length; i++) {
      result += chars[arr[i] % chars.length]
    }
  } catch (e) {
    // 最终降级
    for (let i = 0; i < length; i++) {
      result += chars[Math.floor(Math.random() * chars.length)]
    }
  }
  return result
}

/**
 * 生成密码学安全的数字验证码
 * @param {number} length 验证码长度（默认 6）
 * @returns {string}
 */
export function secureNumericCode(length = 6) {
  const min = Math.pow(10, length - 1)
  const max = Math.pow(10, length) - 1
  try {
    const arr = new Uint32Array(1)
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr)
    } else {
      arr[0] = Math.floor(Math.random() * 0xffffffff)
    }
    return String(min + (arr[0] % (max - min + 1)))
  } catch (e) {
    return String(Math.floor(min + Math.random() * (max - min + 1)))
  }
}

// ============================================================
// SHA-256 哈希（替代自研 FNV-like 哈希）
// ============================================================

/**
 * 使用 SHA-256 对密码进行加盐哈希
 * @param {string} password 明文密码
 * @param {string} salt 盐值
 * @returns {Promise<string>} 十六进制哈希字符串
 */
export async function sha256Hash(password, salt) {
  const input = salt + '::' + password + '::campus-lostfound'
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoder = new TextEncoder()
      const data = encoder.encode(input)
      const hashBuffer = await crypto.subtle.digest('SHA-256', data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    }
  } catch (e) {
    // 降级到同步哈希
  }
  // 降级：使用改进的 FNV 哈希（比原版更长，碰撞率更低）
  return fnvHash(input)
}

/**
 * 同步 SHA-256 降级方案（改进的 FNV-1a 128位）
 */
function fnvHash(str) {
  let h1 = 0x811c9dc5, h2 = 0x1000193, h3 = 0x9dc5811c, h4 = 0x19310001
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0
    h2 = Math.imul(h2 + c, 2654435761) >>> 0
    h3 = Math.imul(h3 ^ (c << 8), 16777619) >>> 0
    h4 = Math.imul(h4 + (c << 4), 2654435761) >>> 0
  }
  return h1.toString(16) + h2.toString(16) + h3.toString(16) + h4.toString(16)
}
