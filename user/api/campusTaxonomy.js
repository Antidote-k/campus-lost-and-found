// ============================================================
// 校园失物招领分类体系（大类 → 小类 → 品牌联想）
// ------------------------------------------------------------
// 设计依据：校园失物真实分布（证件类约1/3、家居日用、数码配件头部集中）
// 目标：覆盖 95%+ 校园物品；大类固定枚举、小类固定枚举、品牌自由输入+联想。
// 对无品牌/难归类物品（钱包、项链、手串、戒指、明信片）单列小类，
// 并附区分性特征引导字段，配合 api/verification.js 完成核验。
// ============================================================

/**
 * 分类树：14 大类 / 88 小类
 * 每个小类含：name 小类名、aliases 同义词（供匹配与联想）、
 *   brandSuggest 品牌联想词（可为空）、uniqueHint 区分性特征引导（难归类物品）
 */
export const CAMPUS_TAXONOMY = [
  {
    category: '证件卡类',
    subs: [
      { name: '校园卡', aliases: ['学生卡', '一卡通', '饭卡', '餐卡'], brandSuggest: [] },
      { name: '身份证', aliases: ['身份证件'], brandSuggest: [] },
      { name: '学生证', aliases: ['学生证件'], brandSuggest: [] },
      { name: '银行卡', aliases: ['储蓄卡', '借记卡', '信用卡'], brandSuggest: ['工商银行', '建设银行', '招商银行'] },
      { name: '门禁卡', aliases: ['门卡', '钥匙卡'], brandSuggest: [] },
      { name: '其他证件', aliases: ['证件', '卡证', '证件卡'], brandSuggest: [] }
    ]
  },
  {
    category: '数码电子',
    subs: [
      { name: '蓝牙耳机', aliases: ['无线耳机', '无线耳塞', '入耳式耳机', 'TWS耳机'], brandSuggest: ['Apple', '华为', '小米', '漫步者', '索尼'] },
      { name: '有线耳机', aliases: ['有线耳塞', '头戴式耳机'], brandSuggest: ['索尼', '铁三角', '森海塞尔'] },
      { name: '手机', aliases: ['智能手机'], brandSuggest: ['Apple', '华为', '小米', 'OPPO', 'vivo', '荣耀'] },
      { name: '平板电脑', aliases: ['平板', 'iPad'], brandSuggest: ['Apple', '华为', '小米'] },
      { name: '笔记本电脑', aliases: ['电脑', '笔记本'], brandSuggest: ['联想', '华为', '戴尔', '苹果', '华硕'] },
      { name: '充电宝', aliases: ['移动电源'], brandSuggest: ['小米', '品胜', '罗马仕', '倍思'] },
      { name: 'U盘', aliases: ['优盘', '闪存盘'], brandSuggest: ['金士顿', '闪迪', '三星'] },
      { name: '数据线充电器', aliases: ['充电线', '充电头', '数据线'], brandSuggest: [] },
      { name: '智能穿戴', aliases: ['智能手表', '手环', '电子表'], brandSuggest: ['Apple', '华为', '小米'] },
      { name: '相机', aliases: ['数码相机', '微单'], brandSuggest: ['佳能', '尼康', '索尼'] },
      { name: '其他数码', aliases: ['数码', '电子产品'], brandSuggest: [] }
    ]
  },
  {
    category: '箱包',
    subs: [
      { name: '双肩包', aliases: ['书包', '背包', '双肩背包'], brandSuggest: ['Nike', '阿迪达斯', 'Jansport', '卡拉羊'] },
      { name: '单肩包', aliases: ['斜挎包', '单肩背包'], brandSuggest: [] },
      { name: '手提包', aliases: ['手提袋', '托特包'], brandSuggest: [] },
      { name: '行李箱', aliases: ['旅行箱', '拉杆箱'], brandSuggest: [] },
      { name: '笔袋', aliases: ['文具袋', '笔盒'], brandSuggest: [] },
      { name: '其他箱包', aliases: ['箱包', '包'], brandSuggest: [] }
    ]
  },
  {
    category: '衣物鞋帽',
    subs: [
      { name: '外套', aliases: ['夹克', '风衣', '棒球服'], brandSuggest: [] },
      { name: '卫衣', aliases: ['连帽卫衣'], brandSuggest: [] },
      { name: '毛衣', aliases: ['针织衫', '开衫'], brandSuggest: [] },
      { name: 'T恤', aliases: ['短袖', '体恤'], brandSuggest: [] },
      { name: '校服', aliases: ['运动服', '校服外套'], brandSuggest: [] },
      { name: '围巾', aliases: ['围脖', '披肩'], brandSuggest: [] },
      { name: '帽子', aliases: ['棒球帽', '渔夫帽', '鸭舌帽', '毛线帽'], brandSuggest: [] },
      { name: '手套', aliases: ['手套套'], brandSuggest: [] },
      { name: '鞋子', aliases: ['运动鞋', '板鞋', '皮鞋'], brandSuggest: ['Nike', '阿迪达斯', '安踏', '李宁'] },
      { name: '其他衣物', aliases: ['衣物', '服饰'], brandSuggest: [] }
    ]
  },
  {
    category: '雨具',
    subs: [
      { name: '折叠伞', aliases: ['雨伞', '晴雨伞', '自动伞', '三折伞'], brandSuggest: ['天堂', '蕉下'] },
      { name: '长柄伞', aliases: ['长伞', '直杆伞'], brandSuggest: [] },
      { name: '雨衣', aliases: ['雨披'], brandSuggest: [] },
      { name: '其他雨具', aliases: ['雨具'], brandSuggest: [] }
    ]
  },
  {
    category: '钥匙',
    subs: [
      { name: '钥匙串', aliases: ['钥匙', '钥匙圈', '钥匙链'], brandSuggest: [] },
      { name: '门禁钥匙', aliases: ['宿舍钥匙', '房门钥匙'], brandSuggest: [] },
      { name: '车钥匙', aliases: ['电动车钥匙', '自行车钥匙'], brandSuggest: [] },
      { name: '其他钥匙', aliases: ['钥匙类'], brandSuggest: [] }
    ]
  },
  {
    category: '文具书本',
    subs: [
      { name: '课本教材', aliases: ['书本', '书籍', '教科书'], brandSuggest: [] },
      { name: '笔记本', aliases: ['记事本', '手账', '练习本'], brandSuggest: [] },
      { name: '笔', aliases: ['钢笔', '中性笔', '圆珠笔', '铅笔'], brandSuggest: ['晨光', '百乐', '斑马'] },
      { name: '文具套装', aliases: ['文具', '尺子', '橡皮'], brandSuggest: [] },
      { name: '计算器', aliases: ['科学计算器'], brandSuggest: ['卡西欧'] },
      { name: '其他文具', aliases: ['文具类'], brandSuggest: [] }
    ]
  },
  {
    category: '生活用品',
    subs: [
      { name: '水杯', aliases: ['保温杯', '水壶', '杯子', '马克杯', '随行杯'], brandSuggest: ['膳魔师', '富光', '苏泊尔'] },
      { name: '眼镜', aliases: ['近视镜', '框架眼镜'], brandSuggest: [] },
      { name: '墨镜', aliases: ['太阳镜', '墨镜镜'], brandSuggest: [] },
      { name: '纸巾湿巾', aliases: ['纸巾', '湿巾', '抽纸'], brandSuggest: [] },
      { name: '护肤品', aliases: ['护手霜', '润唇膏', '防晒霜'], brandSuggest: [] },
      { name: '药品', aliases: ['常用药', '药盒'], brandSuggest: [] },
      { name: '餐具', aliases: ['饭盒', '筷子', '勺子'], brandSuggest: [] },
      { name: '其他生活用品', aliases: ['日用品', '生活用品'], brandSuggest: [] }
    ]
  },
  {
    category: '饰品挂件',
    subs: [
      { name: '项链', aliases: ['小项链', '吊坠', '锁骨链'], brandSuggest: [], uniqueHint: '吊坠形状、链长、扣环样式、刻字' },
      { name: '手串', aliases: ['手链', '佛珠', '手绳'], brandSuggest: [], uniqueHint: '珠子数量、材质、颜色排列、隔珠样式' },
      { name: '戒指', aliases: ['指环'], brandSuggest: [], uniqueHint: '内圈刻字、材质、戒圈大小、镶嵌物' },
      { name: '耳饰', aliases: ['耳环', '耳钉', '耳坠'], brandSuggest: [] },
      { name: '手表首饰', aliases: ['首饰', '饰品'], brandSuggest: [] },
      { name: '挂件', aliases: ['拼豆挂件', '手工挂件', '玩偶挂件', '钥匙扣挂件', 'diy挂件'], brandSuggest: [], uniqueHint: '造型、颜色组合、制作细节、挂绳样式' },
      { name: '其他饰品', aliases: ['饰品类'], brandSuggest: [] }
    ]
  },
  {
    category: '钱包卡包',
    subs: [
      { name: '钱包', aliases: ['长钱包', '短钱包'], brandSuggest: [], uniqueHint: '内夹层物品、卡位数量、磨损位置、内衬颜色' },
      { name: '卡包', aliases: ['卡夹', '名片夹'], brandSuggest: [] },
      { name: '零钱包', aliases: ['零钱袋'], brandSuggest: [] },
      { name: '其他钱包', aliases: ['钱包类'], brandSuggest: [] }
    ]
  },
  {
    category: '纸品卡片',
    subs: [
      { name: '明信片', aliases: ['邮政明信片', '纪念明信片'], brandSuggest: [], uniqueHint: '手写内容、笔迹、邮戳、图案、署名' },
      { name: '贺卡', aliases: ['生日贺卡', '节日贺卡'], brandSuggest: [], uniqueHint: '手写内容、署名、图案' },
      { name: '纪念卡', aliases: ['纪念卡片', '收藏卡'], brandSuggest: [], uniqueHint: '卡面图案、编号、签名' },
      { name: '票据', aliases: ['票根', '演唱会票根', '门票'], brandSuggest: [], uniqueHint: '座位号、场次、票面印记' },
      { name: '照片', aliases: ['照片卡', '小卡', '拍立得'], brandSuggest: [], uniqueHint: '照片内容、背面字迹' },
      { name: '其他纸品', aliases: ['卡片', '纸品'], brandSuggest: [] }
    ]
  },
  {
    category: '运动器材',
    subs: [
      { name: '球类', aliases: ['篮球', '足球', '排球', '羽毛球', '乒乓球'], brandSuggest: ['斯伯丁', '李宁', '尤尼克斯'] },
      { name: '球拍', aliases: ['羽毛球拍', '乒乓球拍', '网球拍'], brandSuggest: ['尤尼克斯', '李宁'] },
      { name: '健身器材', aliases: ['跳绳', '哑铃', '瑜伽垫'], brandSuggest: [] },
      { name: '轮滑滑板', aliases: ['滑板', '轮滑鞋', '平衡车'], brandSuggest: [] },
      { name: '其他运动器材', aliases: ['运动器材'], brandSuggest: [] }
    ]
  },
  {
    category: '玩偶玩具',
    subs: [
      { name: '毛绒玩具', aliases: ['玩偶', '公仔', '布娃娃', '毛绒公仔'], brandSuggest: [] },
      { name: '手办', aliases: ['模型', '潮玩', '盲盒'], brandSuggest: [] },
      { name: '玩具', aliases: ['积木', '魔方', '玩具车'], brandSuggest: [] },
      { name: '其他玩具', aliases: ['玩具类'], brandSuggest: [] }
    ]
  },
  {
    category: '其他',
    subs: [
      { name: '手工制品', aliases: ['手工', 'DIY作品', '手作'], brandSuggest: [], uniqueHint: '造型、材质、制作细节、颜色组合' },
      { name: '纪念品', aliases: ['纪念物', '有纪念意义的物品'], brandSuggest: [], uniqueHint: '纪念意义、独特细节、来源' },
      { name: '无法归类', aliases: ['其他物品', '未知物品'], brandSuggest: [], uniqueHint: '请描述独特细节与来源' }
    ]
  }
]

/** 校园高频品牌联想词库（品牌字段自由输入时的候选） */
export const BRAND_SUGGESTIONS = [...new Set(
  CAMPUS_TAXONOMY.flatMap((c) => c.subs.flatMap((s) => s.brandSuggest))
)].sort()

/** 全部大类名 */
export const CATEGORY_NAMES = CAMPUS_TAXONOMY.map((c) => c.category)

/** 大类 → 小类名列表 */
export function getSubCategories(category) {
  const cat = CAMPUS_TAXONOMY.find((c) => c.category === category)
  return cat ? cat.subs.map((s) => s.name) : []
}

/** 大类 → 品牌联想词 */
export function getBrandSuggestions(category, subCategory) {
  const cat = CAMPUS_TAXONOMY.find((c) => c.category === category)
  if (!cat) return []
  if (subCategory) {
    const sub = cat.subs.find((s) => s.name === subCategory)
    if (sub) return sub.brandSuggest
  }
  return [...new Set(cat.subs.flatMap((s) => s.brandSuggest))].sort()
}

/** 小类名 → 区分性特征引导（难归类物品） */
export function getUniqueHint(category, subCategory) {
  const cat = CAMPUS_TAXONOMY.find((c) => c.category === category)
  if (!cat) return ''
  const sub = cat.subs.find((s) => s.name === subCategory)
  return (sub && sub.uniqueHint) || ''
}

/** 名称/别名 → 大类+小类反查（供 AI 识别结果或输入联想归类） */
export function lookupByAlias(name) {
  const n = String(name || '').toLowerCase()
  if (!n) return null
  for (const cat of CAMPUS_TAXONOMY) {
    for (const sub of cat.subs) {
      if (sub.name.toLowerCase() === n) return { category: cat.category, subCategory: sub.name }
      for (const alias of sub.aliases) {
        if (alias.toLowerCase() === n) return { category: cat.category, subCategory: sub.name }
      }
    }
  }
  return null
}
