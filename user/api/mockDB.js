// 前端 Mock 数据库（本地持久化版）
// 第四轮优化：
// 1. 清除全部填充性种子假数据（pool/items/messages/disputes/handovers/积分余额），
//    数据完全来自用户真实操作，公共池/消息/申诉等页面初始为空态。
// 2. 保留产品配置类数据（会员套餐 plans、积分商品 pointsGoods、问卷模板 questionnaires）。
// 3. 全部运行时数据持久化到本地 Storage（key: campus_mock_db），跨会话不再重置。
//    api 层每个写操作后必须调用 saveDB()。
// 公共池与我的上传记录共享同一份数据：上传成功后新物品会被 unshift 进 pool，
// 因此「公共池」列表与「我的上传记录」都能看到它——无需后端即可跑通闭环。

import { secureRandom } from '../utils/common.js'

const DB_KEY = 'campus_mock_db'

// ---------- 持久化读写 ----------
function loadDB () {
  try {
    return uni.getStorageSync(DB_KEY) || null
  } catch (e) {
    return null
  }
}

const saved = loadDB()

// ---------- 运行时数据（初始为空，由用户操作产生） ----------
export const pool = (saved && Array.isArray(saved.pool)) ? saved.pool : []
export const items = (saved && Array.isArray(saved.items)) ? saved.items : []
export const orders = (saved && Array.isArray(saved.orders)) ? saved.orders : []
export const messages = (saved && Array.isArray(saved.messages)) ? saved.messages : []
export const pointsHistory = (saved && Array.isArray(saved.pointsHistory)) ? saved.pointsHistory : []
export const disputes = (saved && Array.isArray(saved.disputes)) ? saved.disputes : []
export const handovers = (saved && Array.isArray(saved.handovers)) ? saved.handovers : []
export const questionnaires = (saved && Array.isArray(saved.questionnaires)) ? saved.questionnaires : [
  {
    id: 'q_owner', role: 'owner', title: '失主自证问卷',
    questions: [
      { q: '请描述物品的颜色与主要特征', placeholder: '例如：黑色、Nike、拉链有小挂件' },
      { q: '物品内/背面是否有专属标记或签名', placeholder: '例如：扉页有我的签名' },
      { q: '您最后一次见到它的时间地点', placeholder: '例如：1月12日 图书馆三楼' }
    ],
    status: 'pending'
  },
  {
    id: 'q_picker', role: 'picker', title: '拾取人答题',
    questions: [
      { q: '您是在哪里捡到这件物品的', placeholder: '例如：操场看台' },
      { q: '捡到时物品的摆放状态', placeholder: '例如：放在座椅上' },
      { q: '是否有发现任何身份信息', placeholder: '例如：无，仅物品本身' }
    ],
    status: 'pending'
  }
]
// 积分余额：新用户从 0 开始，通过上传/交接等行为获取
export const pointsState = (saved && saved.pointsState) ? saved.pointsState : { balance: 0 }

/** 持久化全部运行时数据（api 层写操作后调用） */
export function saveDB () {
  try {
    uni.setStorageSync(DB_KEY, {
      pool, items, orders, messages, pointsHistory, disputes, handovers, questionnaires, pointsState
    })
  } catch (e) { console.error('[mockDB] saveDB failed:', e) }
}

/** 清空运行时数据（保留产品配置），供"重置演示数据"类功能使用 */
export function resetDB () {
  pool.length = 0
  items.length = 0
  orders.length = 0
  messages.length = 0
  pointsHistory.length = 0
  disputes.length = 0
  handovers.length = 0
  questionnaires.forEach(q => { q.status = 'pending'; delete q.passed; delete q.score; delete q.answers })
  pointsState.balance = 0
  saveDB()
}

// ---------- 消息生成（业务节点自动产生真实消息） ----------
export function pushMessage ({ type, title, summary, content, emoji }) {
  messages.unshift({
    id: 'm_' + Date.now().toString(36) + secureRandom(8),
    type: type || 'system',
    title: title || '系统通知',
    summary: summary || '',
    content: content || summary || '',
    time: '刚刚',
    unread: true,
    emoji: emoji || '🔔'
  })
  saveDB()
}

// ---------- ID 生成（时间戳+随机，避免持久化后 ID 冲突） ----------
function rid (prefix) {
  return prefix + '_' + Date.now().toString(36) + secureRandom(4)
}
export function nextUploadId () { return rid('p') }
export function nextItemId () { return rid('i') }
export function nextOrderId () { return rid('o') }
export function nextPointsHistoryId () { return rid('ph') }
export function nextDisputeId () { return rid('d') }
export function nextHandoverId () { return rid('h') }

// ---------- 积分 ----------
export function deductPoints (n) {
  pointsState.balance = Math.max(0, pointsState.balance - n)
  saveDB()
  return pointsState.balance
}
export function addPoints (n) {
  pointsState.balance = Math.max(0, pointsState.balance + n)
  saveDB()
  return pointsState.balance
}

// ============================================================
//  产品配置类数据（非用户数据，不清除、不持久化）
// ============================================================

// 会员套餐
export const plans = [
  {
    id: 'plan_monthly', name: '月度会员', period: '1 个月', price: 12, originalPrice: 18,
    tag: '灵活', badge: '', highlight: false,
    perks: ['AI 智能监控（物品保护）', '无限次认领', '优先客服']
  },
  {
    id: 'plan_quarterly', name: '季度会员', period: '3 个月', price: 30, originalPrice: 45,
    tag: '热门', badge: '推荐', highlight: true,
    perks: ['AI 智能监控（物品保护）', '无限次认领', '专属匹配加速', '优先客服']
  },
  {
    id: 'plan_yearly', name: '年度会员', period: '12 个月', price: 98, originalPrice: 168,
    tag: '超值', badge: '省 42%', highlight: false,
    perks: ['AI 智能监控（物品保护）', '无限次认领', '专属匹配加速', '生日礼遇', '优先客服']
  }
]

// 积分商城商品
export const pointsGoods = [
  { id: 'g_1', name: '校园文创帆布袋', emoji: '👜', cost: 200, stock: 50, tag: '热门', desc: '环保帆布，校徽丝印' },
  { id: 'g_2', name: '定制水杯', emoji: '🥤', cost: 350, stock: 30, tag: '新品', desc: '316 不锈钢，校园限定配色' },
  { id: 'g_3', name: '限定贴纸包', emoji: '🏷️', cost: 80, stock: 200, tag: '', desc: '12 款校园 IP 贴纸' },
  { id: 'g_4', name: '图书馆周卡', emoji: '📚', cost: 500, stock: 20, tag: '稀缺', desc: '研修间优先预约权益' },
  { id: 'g_5', name: '失物招领周边礼盒', emoji: '🎁', cost: 800, stock: 10, tag: '尊享', desc: '帆布袋+水杯+贴纸全套' },
  { id: 'g_6', name: '校园咖啡券', emoji: '☕', cost: 120, stock: 100, tag: '', desc: '合作咖啡店 5 元抵用' }
]
