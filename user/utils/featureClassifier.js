// ============================================================
// 特征区分度分级模块
// 将物主填写的痕迹描述分为：公共特征 / 独占特征 / 不确定
// 仅独占特征参与出题权重，公共特征不计入验证分
// ============================================================

/**
 * 特征分类枚举
 */
export const FEATURE_CLASS = {
  PUBLIC: 'public',           // 公共特征 — 任何同类物品都可能有（颜色、品牌、材质等）
  DISTINCTIVE: 'distinctive', // 独占/区分性特征 — 类似 ID（特定位置的划痕、独特贴纸等）
  AMBIGUOUS: 'ambiguous'     // 不确定 — 需人工判断
}

/**
 * 公共特征关键词库
 * 匹配到这些关键词的痕迹为"公共特征"，不计入验证权重
 */
const PUBLIC_PATTERNS = [
  // 纯颜色描述（无具体位置限定）
  /^(黑色|白色|灰色|蓝色|红色|绿色|黄色|粉色|紫色|棕色|银色)$/,
  /^(深色|浅色|暗色|亮色)\w{0,2}$/,
  // 纯品牌名（无具体位置+特征）
  /^(苹果|华为|小米|三星|OPPO|vivo|荣耀|联想|戴尔|惠普|索尼)$/,
  // 纯品类词
  /^(水杯|杯子|耳机|充电宝|雨伞|伞|书包|背包|笔袋|笔记本)$/,
  // 常见材质（无具体磨损描述）
  /^(塑料|金属|不锈钢|铝合金|皮革|帆布|尼龙|硅胶|玻璃|陶瓷)$/,
  // 无具体性的模糊描述
  /^(有一点?旧|正常使用痕迹|有些磨损|轻微划痕|无明显特征|普通|一般)$/
]

/**
 * 独占特征关键词库
 * 匹配到这些关键词的痕迹为"独占特征"，计入验证权重
 */
const DISTINCTIVE_PATTERNS = [
  // 具体位置 + 损伤类型
  /(正面|背面|底部|顶部|侧面|左上|右上|左下|右下|内[侧部]|外[侧部]|边缘|角落|盖子|杯身|杯底|屏幕|边框|表带).{0,4}(划痕|磕痕|裂纹|凹陷|掉漆|磨损|褪色|氧化)/,
  // 具体标记
  /(贴纸|贴了|刻字|刻了|签名|写了|画了|涂鸦|喷漆|编号|序列号|首字母|姓名|学号)/,
  // 具体数量 + 描述
  /(一道|两?条|一个|两?处|几颗|数颗).{0,6}(划痕|裂痕|磕痕|标记|贴纸|缺口)/,
  // 特殊标记内容
  /(小熊|卡通|动漫|文字|字母|数字|名字|校徽|logo).{0,4}(贴纸|标记|图案|刻字)/,
  // 独特气味/声音
  /(气味|味道|声响|吱嘎|松动|晃动)/
]

/**
 * 对单个维度执行区分度分类
 * @param {{location: string, type: string, detail: string}} dim - 痕迹维度
 * @returns {{class: string, reason: string}}
 */
export function classifyFeature(dim) {
  const text = [dim.location, dim.type, dim.detail].filter(Boolean).join(' ')

  // 空内容 → 不确定
  if (!text.trim() || text.trim().length < 2) {
    return { class: FEATURE_CLASS.AMBIGUOUS, reason: '未填写或内容过短' }
  }

  // 先检查是否为独占特征
  for (const pattern of DISTINCTIVE_PATTERNS) {
    if (pattern.test(text)) {
      const match = text.match(pattern)
      return { class: FEATURE_CLASS.DISTINCTIVE, reason: `匹配独占特征规则：${match ? match[0] : pattern.source}` }
    }
  }

  // 再检查是否为公共特征
  for (const pattern of PUBLIC_PATTERNS) {
    if (pattern.test(text.trim())) {
      const match = text.trim().match(pattern)
      return { class: FEATURE_CLASS.PUBLIC, reason: `匹配公共特征规则：${match ? match[0] : pattern.source}` }
    }
  }

  // 描述较长（≥15字）且未被公共规则匹配 → 偏向独占
  if (text.length >= 15) {
    return { class: FEATURE_CLASS.DISTINCTIVE, reason: '描述详细，超过 15 字，归类为候选独占特征' }
  }

  // 兜底 → 不确定
  return { class: FEATURE_CLASS.AMBIGUOUS, reason: '无法自动判定，需人工复核' }
}

/**
 * 对物品全部特征维度做分级汇总
 * @param {Array<{key:string, location:string, type:string, detail:string}>} dimensions
 * @returns {{features: Array, stats: {distinctive:number, public:number, ambiguous:number}}}
 */
export function classifyAllFeatures(dimensions) {
  const features = dimensions.map(dim => {
    const result = classifyFeature(dim)
    return { ...dim, class: result.class, classReason: result.reason }
  })

  const stats = {
    distinctive: features.filter(f => f.class === FEATURE_CLASS.DISTINCTIVE).length,
    public: features.filter(f => f.class === FEATURE_CLASS.PUBLIC).length,
    ambiguous: features.filter(f => f.class === FEATURE_CLASS.AMBIGUOUS).length
  }

  return { features, stats }
}

/**
 * 检查物品是否有足够的独占特征
 * @param {Array} features - classifyAllFeatures 的输出
 * @returns {{sufficient: boolean, count: number, message: string}}
 */
export function hasSufficientDistinctive(features) {
  const count = features.filter(f => f.class === FEATURE_CLASS.DISTINCTIVE).length
  if (count >= 2) return { sufficient: true, count, message: `含 ${count} 项独占特征，区分度充足` }
  if (count === 1) return { sufficient: false, count, message: '仅 1 项独占特征，区分度不足，建议补充更多细节' }
  return { sufficient: false, count: 0, message: '无独占特征，该物品可能无法通过问卷验证，强烈建议补充独有痕迹描述' }
}
