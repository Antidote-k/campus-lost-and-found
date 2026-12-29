import { request, USE_MOCK } from '../utils/request'
import { userStore, CLAIM_DAILY_LIMIT } from '../store/user'
import { pool, items, handovers, nextHandoverId, saveDB, pushMessage } from './mockDB'
import { sameCategory, extractColor, colorOverlap, secureRandom } from '../utils/common.js'

// ============ 公共池认领接口 ============
// Mock 模式：直接把对应物品从公共池移除（status 置 'claimed' → getList 按 in_pool 过滤即消失），
// 并把 uploadStatus 置 'transferred'（拾取人的「我的上传记录」据此显示"已移交 +10积分"），
// 同时自动创建交接单（认领→交接闭环衔接），返回 data.handoverId 供后续交接流程使用。
// 接真后端时去掉 if(USE_MOCK) 分支。

/** 认领某件公共池物品（模拟拾取人确认交接完成，自动生成交接单） */
export function claimItem(id) {
  if (USE_MOCK) {
    const item = pool.find((i) => i.id === id) || null
    if (item) {
      item.status = 'claimed' // 离开公共池
      item.uploadStatus = 'transferred' // 模拟移交完成
      // 关联失主登记物品：找到与池内物品品类/颜色匹配的登记物，
      // 交接完成（confirmReceive）时据此把登记物状态回写为 returned
      const registered = items.filter((it) => ['lost', 'registered', 'matched'].includes(it.status))
      const matchedReg = registered.find((reg) => sameCategory(item.category || '', reg.category || '') &&
        (!extractColor(item) || !reg.color || colorOverlap(extractColor(item), reg.color))) || null
      // 自动创建交接单：关联公共池物品与失主登记物，供交接码/交接追踪/评价环节使用
      const h = {
        id: nextHandoverId(),
        itemName: item.name || '认领物品',
        code: 'HJ-' + secureRandom(6),
        status: 'pending',
        from: item.finder || '拾取人',
        to: '您',
        place: '学生服务中心',
        itemId: matchedReg ? matchedReg.id : '',
        poolId: item.id,
        createdAt: Date.now()
      }
      handovers.unshift(h)
      item.handoverId = h.id
      saveDB()
      pushMessage({ type: 'claim', title: '认领申请已提交', summary: `您对「${item.name}」的认领申请正在等待交接确认`, content: '认领验证已通过，请等待拾取人确认交接安排。交接码生成后可前往招领点领取。', emoji: '✅' })
    }
    return Promise.resolve({ code: 0, message: 'ok', data: item })
  }
  return request({ url: `/public-pool/${id}/claim`, method: 'POST' })
}

// ============ 认领限频（防冒领，所有用户统一上限）============
// 计数统一落在 userStore（前端 Mock 态），接真后端后由服务端下发 quota 并核销。

/** 获取当前认领额度 */
export function getClaimQuota () {
  if (USE_MOCK) {
    return Promise.resolve({
      code: 0,
      message: 'ok',
      data: {
        limit: CLAIM_DAILY_LIMIT,
        used: userStore.state.claimUsedToday,
        remaining: userStore.claimRemaining()
      }
    })
  }
  return request({ url: '/claim/quota', method: 'GET' })
}

/** 核销一次认领额度（成功认领后调用），返回剩余次数 */
export function consumeClaim () {
  if (USE_MOCK) {
    return Promise.resolve({
      code: 0,
      message: 'ok',
      data: { remaining: userStore.consumeClaim() }
    })
  }
  return request({ url: '/claim/consume', method: 'POST' })
}

// ============ 认领前置校验：登记物匹配 ============
// 用户在公共池点「这好像是我的」时，系统将目标物品与用户已登记物品做初步比对
// （种类 category + 颜色 color），无匹配项则驳回认领申请。
// 这是防冒领的核心机制——只有登记过丢失物品的用户才能发起对应品类认领。

/**
 * 前置校验：目标物品是否与用户已登记物品匹配
 * @param {string} poolItemId - 公共池物品 ID
 * @returns {Promise<{code:number, message:string, data:{matched:boolean, reason:string, matchedItem?:object}}>}
 */
export function preCheckClaim (poolItemId) {
  if (USE_MOCK) {
    const target = pool.find((i) => i.id === poolItemId) || null
    if (!target) {
      return Promise.resolve({ code: 400, message: '物品不存在', data: { matched: false, reason: '物品不存在' } })
    }

    // 获取用户已登记物品（status 为 lost/registered/monitoring 的才是"丢失/监控中"的）
    const registered = items.filter((it) =>
      ['lost', 'registered', 'monitoring'].includes(it.status)
    )

    if (registered.length === 0) {
      return Promise.resolve({
        code: 0,
        message: 'ok',
        data: {
          matched: false,
          reason: 'NO_REGISTERED_ITEMS',
          hint: '你还没有登记任何丢失物品，请先登记后再发起认领'
        }
      })
    }

    // 比对逻辑：category 相同 或 父类目命中 + 颜色匹配（从 tags/attrs/color 字段提取）
    const targetCategory = target.category || ''
    const targetColor = extractColor(target)

    const match = registered.find((reg) => {
      const catMatch = sameCategory(targetCategory, reg.category || '')
      if (!catMatch) return false
      // 有颜色信息时才比对颜色；没有颜色则仅靠品类通过
      const regColor = (reg.color || '').trim()
      if (!targetColor || !regColor) return true
      return colorOverlap(targetColor, regColor)
    })

    if (!match) {
      return Promise.resolve({
        code: 0,
        message: 'ok',
        data: {
          matched: false,
          reason: 'NO_MATCH',
          hint: `未在你的登记物品中找到与「${target.name}」匹配的物品（${targetCategory}），请先登记该类丢失物品`
        }
      })
    }

    return Promise.resolve({
      code: 0,
      message: 'ok',
      data: {
        matched: true,
        reason: 'MATCH_FOUND',
        matchedItem: { id: match.id, name: match.name, category: match.category, color: match.color },
        hint: `已匹配到你的登记物品：${match.name}`
      }
    })
  }
  return request({ url: `/public-pool/${poolItemId}/pre-check`, method: 'POST' })
}

// —— 辅助函数已统一迁移至 utils/common.js ——
// extractColor, sameCategory, colorOverlap, isColorWord, COLOR_WORDS
// 均从 ../utils/common.js 导入，避免与 semanticEngine.js 重复定义且不一致
