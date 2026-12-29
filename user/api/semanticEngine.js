// ============================================================
// 本地语义匹配引擎（AI 替代方案·第一期）
// ------------------------------------------------------------
// 替代原 Jaccard 精确分词匹配，解决同义词漏配问题：
//   「蓝牙耳机」vs「无线耳机」、「黑色双肩包」vs「书包」等。
// 三层信号融合：
//   1) 字符 n-gram 余弦相似度 —— 捕捉部分字面重叠（35 分）
//   2) 同义概念集 Jaccard —— 捕捉同义/近义/上下位词（50 分）
//   3) 结构化属性命中 —— 品类/品牌/颜色/emoji（15/20/10/5 分）
// 总分上限 99，与既有状态机阈值（≥85 已找到、≥60 匹配中）兼容。
//
// 预留升级位：mode 切换为 'cloud' 后，getEmbedding() 可接入
// text-embedding-v4（0.07 元/百万 Token），向量余弦替换本地 n-gram，
// 接口签名不变，调用方无感知。
// ============================================================

// 引擎模式：'local' 本地计算 | 'cloud' 云端向量（预留）
export const ENGINE_MODE = 'local'

import { CAMPUS_TAXONOMY } from './campusTaxonomy'
import { normalize, COLOR_WORDS, extractColorSet, colorOverlap } from '../utils/common.js'

// ---------- 文本规范化（已迁移至 utils/common.js） ----------

// ---------- 字符 n-gram 向量（bigram + trigram） ----------
function ngramVector (text, weightMap) {
  const t = normalize(text)
  const vec = {}
  if (!t) return vec
  const grams = []
  for (let i = 0; i < t.length - 1; i++) grams.push(t.slice(i, i + 2))
  for (let i = 0; i < t.length - 2; i++) grams.push(t.slice(i, i + 3))
  if (t.length === 1) grams.push(t)
  grams.forEach((g) => { vec[g] = (vec[g] || 0) + 1 })
  // 字段权重：名称信号重复计权
  if (weightMap) {
    Object.keys(vec).forEach((g) => { vec[g] *= weightMap })
  }
  return vec
}

function cosine (va, vb) {
  let dot = 0
  let na = 0
  let nb = 0
  Object.keys(va).forEach((k) => { na += va[k] * va[k] })
  Object.keys(vb).forEach((k) => { nb += vb[k] * vb[k] })
  if (!na || !nb) return 0
  Object.keys(va).forEach((k) => { if (vb[k]) dot += va[k] * vb[k] })
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

// ---------- 同义概念组（校园失物高频词表） ----------
// 命中同一组的词视为同一概念；未命中任何组的词作为独立概念参与 Jaccard。
const SYNONYM_GROUPS = [
  ['耳机', '蓝牙耳机', '无线耳机', '无线耳塞', '入耳式耳机', '头戴式耳机', '降噪耳机', 'airpods', 'tws'],
  ['背包', '双肩包', '书包', '双肩背包', '单肩包', '斜挎包', '旅行包'],
  ['校园卡', '学生卡', '一卡通', '饭卡', '餐卡', '校园一卡通'],
  ['门禁卡', '门卡'],
  ['身份证', '身份证件'],
  ['银行卡', '储蓄卡', '借记卡', '信用卡'],
  ['手机', '智能手机'],
  ['雨伞', '遮阳伞', '折叠伞', '自动伞', '长柄伞', '晴雨伞'],
  ['水杯', '保温杯', '水壶', '杯子', '马克杯', '随行杯'],
  ['钥匙', '钥匙串', '钥匙圈', '钥匙链'],
  ['眼镜', '墨镜', '太阳镜'],
  ['充电宝', '移动电源'],
  ['钱包', '卡包', '零钱包'],
  ['笔记本电脑', '电脑', '平板电脑', 'ipad', '平板'],
  ['课本', '教材', '书本', '书籍'],
  ['手表', '电子表', '智能手表', '手环'],
  ['帽子', '棒球帽', '渔夫帽', '鸭舌帽'],
  ['外套', '卫衣', '夹克', '衣服', '上衣'],
  ['挂件', '拼豆挂件', '手工挂件', '玩偶挂件', '钥匙扣挂件', 'diy挂件'],
  ['卡片', '贺卡', '明信片', '纪念卡', '小卡', '照片卡'],
  ['耳机壳', '耳机套', '保护壳', '手机壳'],
  ['笔', '钢笔', '中性笔', '圆珠笔'],
  ['笔记本', '记事本', '手账'],
  ['钱包卡证', '证件'],
  ['玩偶', '毛绒玩具', '公仔', '布娃娃']
]

// ---------- 并入分类体系别名（单一同义词源） ----------
// 从 CAMPUS_TAXONOMY 提取每个小类的「小类名 + 别名」构成候选组，
// 与既有 SYNONYM_GROUPS 做并查集合并：若候选组与既有组存在共同词，
// 则合并为同一概念组，避免同一概念被拆成两个组导致 Jaccard 失真。
const TAXONOMY_CANDIDATE_GROUPS = CAMPUS_TAXONOMY.flatMap((cat) =>
  cat.subs
    .map((sub) => [sub.name, ...(sub.aliases || [])].map((w) => normalize(w)).filter(Boolean))
    .filter((g) => g.length >= 2)
)

function buildMergedGroups () {
  const groups = SYNONYM_GROUPS.map((g) => new Set(g.map(normalize)))
  TAXONOMY_CANDIDATE_GROUPS.forEach((cand) => {
    // 找到与候选组有交集的既有组下标
    const hitIdx = new Set()
    groups.forEach((g, gi) => {
      if (cand.some((w) => g.has(w))) hitIdx.add(gi)
    })
    if (hitIdx.size === 0) {
      groups.push(new Set(cand))
    } else {
      // 合并到第一个命中的组
      const target = groups[[...hitIdx][0]]
      cand.forEach((w) => target.add(w))
      // 其余命中的组也并入（传递合并，倒序 splice 避免索引偏移）
      const hitArr = [...hitIdx].filter((gi) => gi !== [...hitIdx][0])
      for (let i = hitArr.length - 1; i >= 0; i--) {
        const other = groups[hitArr[i]]
        if (other && other !== target) {
          other.forEach((w) => target.add(w))
          groups.splice(hitArr[i], 1)
        }
      }
    }
  })
  return groups
}

// 懒加载合并同义词组（避免模块加载时立即执行 O(n*m) 计算）
let _mergedGroups = null
function getMergedGroups() {
  if (!_mergedGroups) _mergedGroups = buildMergedGroups()
  return _mergedGroups
}

// 概念提取：返回概念集合（组命中记为 group:i，未命中原词记为 token）
function conceptSet (item) {
  const concepts = new Set()
  const text = normalize([item.name, item.category, item.brand].filter(Boolean).join(' '))
  if (!text) return concepts
  getMergedGroups().forEach((group, gi) => {
    for (const w of group) {
      if (text.includes(normalize(w))) {
        concepts.add('group:' + gi)
        break
      }
    }
  })
  return concepts
}

function jaccardSets (sa, sb) {
  if (!sa.size && !sb.size) return 0
  let inter = 0
  sa.forEach((c) => { if (sb.has(c)) inter++ })
  const union = sa.size + sb.size - inter
  return union ? inter / union : 0
}

// ---------- 颜色词表与重叠判断（已迁移至 utils/common.js） ----------
// COLOR_WORDS, extractColorSet（原 extractColors）, colorOverlap 均从 ../utils/common.js 导入

// ---------- 物品 → 加权文本（名称 3 倍、品类 2 倍、描述 1 倍） ----------
// 描述文本参与向量：使 DIY 手工品、纪念卡片等无品牌独特物品的
// 自由描述也能贡献匹配信号（独特物品寻物的基础能力）。
function itemText (item) {
  const name = String(item.name || '')
  const category = String(item.category || '')
  const brand = String(item.brand || '')
  const desc = String(item.desc || '') + ' ' + String(item.traceDesc || '')
  const tagText = (item.tags || []).map((t) => t.text).join(' ')
  return [name, name, name, category, category, brand, tagText, desc].filter(Boolean).join(' ')
}

// ============================================================
// 语义相似度评分（0-99）
// ============================================================
export function semanticScore (a, b) {
  if (!a || !b) return 0

  // 1) 字符 n-gram 余弦（35 分）
  const ngram = cosine(ngramVector(itemText(a)), ngramVector(itemText(b)))

  // 2) 同义概念集 Jaccard（50 分）
  const concept = jaccardSets(conceptSet(a), conceptSet(b))

  // 3) 结构化属性命中（30 分内分配）
  const categoryEq = (a.category && b.category && a.category === b.category) ? 1 : 0
  const brandEq = (a.brand && b.brand && normalize(a.brand) === normalize(b.brand)) ? 1 : 0
  const colorHit = colorOverlap(extractColorSet(a), extractColorSet(b)) ? 1 : 0
  const emojiEq = (a.emoji && b.emoji && a.emoji === b.emoji) ? 1 : 0

  const score = 35 * ngram + 50 * concept + 15 * categoryEq + 20 * brandEq + 10 * colorHit + 5 * emojiEq
  return Math.min(99, Math.round(score))
}

// ============================================================
// 云端向量接口位（预留，接 text-embedding-v4）
// 接入后：semanticScore 中的 ngram 余弦可替换为云端向量余弦，
// 概念组与属性加权逻辑保留作为融合信号。
// ============================================================
export async function getEmbedding (text) {
  if (ENGINE_MODE === 'local') {
    // 本地模式：返回 n-gram 伪向量（仅用于本地余弦，已在 semanticScore 内部完成）
    return ngramVector(text)
  }
  // TODO(第二期): 云函数调用 text-embedding-v4
  // const res = await uniCloud.callFunction({ name: 'ai-embedding', data: { text } })
  // return res.result.vector
  return ngramVector(text)
}
