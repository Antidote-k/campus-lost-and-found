<template>
  <view class="page-shell re-root">
    <view class="ambient ambient--teal"></view>

    <app-header :title="pageTitle">
      <template #right>
        <text class="reset" @tap="onReset">重置</text>
      </template>
    </app-header>

    <view class="content">
      <view class="photo-section">
        <text class="section-label">物品照片（{{ photos.filter(p => p.src).length }}/9）</text>
        <view class="photo-strip">
          <view class="photo-cell" v-for="(p, i) in photos" :key="i">
            <view class="photo-thumb">
              <text v-if="p.src" class="photo-emoji">🖼️</text>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
            </view>
            <text class="photo-label">{{ p.label }}</text>
          </view>
          <view class="photo-cell add" @tap="onAdd">
            <svg viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <text class="photo-label">添加</text>
          </view>
        </view>
      </view>

      <view class="form-card soft-card">
        <view class="field">
          <text class="field-label">物品名称 <text class="req">*</text></text>
          <view class="field-wrap">
            <input class="field-input" type="text" placeholder="例如：AirPods Pro 2" v-model="name" />
          </view>
        </view>

        <view class="field-row">
          <view class="field">
            <text class="field-label">品牌 <text class="req">*</text></text>
            <view class="field-wrap">
              <input class="field-input" type="text" placeholder="例如：Apple" v-model="brand" />
            </view>
          </view>
          <view class="field">
            <text class="field-label">型号 <text class="opt">选填</text></text>
            <view class="field-wrap">
              <input class="field-input" type="text" placeholder="例如：MQD83" v-model="model" />
            </view>
          </view>
        </view>

        <view class="field">
          <text class="field-label">物品大类 <text class="req">*</text></text>
          <app-picker v-model="category" :options="categoryOptions" placeholder="请选择物品大类" />
        </view>

        <view class="field" v-if="subOptions.length">
          <text class="field-label">物品小类 <text class="opt">选填</text></text>
          <app-picker v-model="subCategory" :options="subOptions" placeholder="请进一步选择小类" />
        </view>

        <view class="brand-suggest" v-if="brandSuggest.length">
          <text class="brand-suggest__label">常见品牌：</text>
          <text
            v-for="(b, i) in brandSuggest"
            :key="i"
            class="brand-suggest__tag"
            :class="{ 'is-active': brand === b }"
            @tap="brand = brand === b ? '' : b"
          >{{ b }}</text>
        </view>

        <view class="hairline divider"></view>

        <view class="field">
          <text class="field-label">颜色 <text class="req">*</text></text>
          <view class="field-wrap">
            <input class="field-input" type="text" placeholder="物品外观颜色" v-model="color" />
          </view>
        </view>

        <view class="field-row">
          <view class="field">
            <text class="field-label">材质 <text class="opt">选填</text></text>
            <view class="field-wrap">
              <input class="field-input" type="text" placeholder="主要材质" v-model="material" />
            </view>
          </view>
        </view>

        <view class="hairline divider"></view>

        <view class="field">
          <text class="field-label">区分性特征 <text class="req">*</text></text>
          <view class="field-wrap">
            <input class="field-input" type="text" :placeholder="uniqueHint || '划痕、磨损、贴纸、刻字等独有特征'" v-model="note" />
          </view>
          <text class="field-hint">{{ uniqueHint || '如右上角划痕、表面褪色、背面贴纸、内圈刻字、珠子数量等只有主人知道的细节' }}</text>
          <text class="field-hint field-hint--warn">同类相似物品（如两把黑伞）靠这些区分性特征核验归属，务必填写</text>
        </view>
      </view>

      <button class="btn-gradient save-btn" @tap="onSave">保存编辑</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import AppPicker from '../../components/app-picker.vue'
import { createItem } from '../../api/items'
import { userStore } from '../../store/user'
import { requireRegistrationQuota } from '../../utils/memberGate'
import { CAMPUS_TAXONOMY, CATEGORY_NAMES, getSubCategories, getBrandSuggestions, getUniqueHint, lookupByAlias } from '../../api/campusTaxonomy'

const photos = ref([
  { label: '正面', src: true },
  { label: '细节', src: true },
  { label: '瑕疵', src: true },
  { label: '', src: false },
  { label: '', src: false },
  { label: '', src: false }
])

const name = ref('')
const brand = ref('')
const model = ref('')
const category = ref('')
const subCategory = ref('')
const color = ref('')
const material = ref('')
const note = ref('')

// —— 分类体系级联 ——
const categoryOptions = CATEGORY_NAMES
const subOptions = computed(() => getSubCategories(category.value))
const brandSuggest = computed(() => getBrandSuggestions(category.value, subCategory.value))
const uniqueHint = computed(() => getUniqueHint(category.value, subCategory.value))

// 页面标题随入口模式变化
const pageTitle = ref('手动编辑')

// 接收入口参数回填：ai_confirm 模式带全部识别结果并改标题；
// 其他入口也按传入字段回填；manual 或未传参则保持空白。
onLoad((q) => {
  q = q || {}
  if (q.mode === 'ai_confirm') pageTitle.value = '确认识别信息'
  // uni-app H5 通常自动 decode query，防御性处理确保中文
  const v = (key) => { try { return decodeURIComponent(q[key] || '') } catch(e) { return q[key] || '' } }
  if (q.name) name.value = v('name')
  if (q.brand) brand.value = v('brand')
  if (q.model) model.value = v('model')
  if (q.type) {
    // AI 识别传入的物品名尝试反查分类树
    const looked = lookupByAliasSafe(v('type'))
    if (looked) {
      category.value = looked.category
      subCategory.value = looked.subCategory
    } else {
      category.value = v('type')
    }
  }
  if (q.category) category.value = v('category')
  if (q.subCategory) subCategory.value = v('subCategory')
  if (q.color) color.value = v('color')
  if (q.material) material.value = v('material')
})

function lookupByAliasSafe (name) {
  try { return lookupByAlias(name) } catch (e) { return null }
}

// 大类→emoji 映射（分类体系大类名）
const CATEGORY_EMOJI = {
  '证件卡类': '🪪', '数码电子': '📱', '箱包': '🎒', '衣物鞋帽': '🧥', '雨具': '🌂',
  '钥匙': '🔑', '文具书本': '📚', '生活用品': '🥤', '饰品挂件': '📿', '钱包卡包': '👛',
  '纸品卡片': '💌', '运动器材': '🏀', '玩偶玩具': '🧸', '其他': '📦'
}
function pickEmoji (cat) { return CATEGORY_EMOJI[cat] || '📦' }

// 大类→渐变色映射
const CATEGORY_BG = {
  '证件卡类': 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', '数码电子': 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
  '箱包': 'linear-gradient(135deg,#FFF7ED,#FED7AA)', '衣物鞋帽': 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
  '雨具': 'linear-gradient(135deg,#FEF3C7,#FDE68A)', '钥匙': 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
  '文具书本': 'linear-gradient(135deg,#EDE9FE,#DDD6FE)', '生活用品': 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
  '饰品挂件': 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', '钱包卡包': 'linear-gradient(135deg,#FEF3C7,#FDE68A)',
  '纸品卡片': 'linear-gradient(135deg,#FCE7F3,#FBCFE8)', '运动器材': 'linear-gradient(135deg,#DBEAFE,#BFDBFE)',
  '玩偶玩具': 'linear-gradient(135deg,#FCE7F3,#FBCFE8)'
}
function pickBg (cat) { return CATEGORY_BG[cat] || 'linear-gradient(135deg,#E8F5F4,#D1EBEA)' }

const onAdd = () => {
  const filledCount = photos.value.filter(p => p.src).length
  if (filledCount >= 9) {
    uni.showToast({ title: '已达上限 9 张', icon: 'none' })
    return
  }
  uni.chooseImage({
    count: 1,
    sourceType: ['album', 'camera'],
    success: (res) => {
      const path = res.tempFilePaths && res.tempFilePaths[0]
      if (!path) return
      const idx = photos.value.findIndex(p => !p.src)
      if (idx >= 0) {
        photos.value[idx] = { ...photos.value[idx], src: true, path }
      } else {
        photos.value.push({ label: '', src: true, path })
      }
      uni.showToast({ title: '已添加照片', icon: 'none' })
    }
  })
}
const onReset = () => {
  name.value = ''; brand.value = ''; model.value = ''
  category.value = ''; subCategory.value = ''
  color.value = ''; material.value = ''; note.value = ''
  uni.showToast({ title: '已重置', icon: 'none' })
}
const onSave = async () => {
  if (!name.value || !category.value || !color.value || !note.value) {
    uni.showToast({ title: '请填写必填项（名称、大类、颜色、区分性特征）', icon: 'none' })
    return
  }
  // 免费用户登记额度守卫（会员不限量）
  if (!userStore.isMember.value && userStore.isRegistrationFull()) {
    requireRegistrationQuota('/pages/register-edit/register-edit', 'push')
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const res = await createItem({
      name: name.value,
      emoji: pickEmoji(category.value),
      category: category.value,
      subCategory: subCategory.value,
      bg: pickBg(category.value),
      brand: brand.value,
      model: model.value,
      color: color.value,
      material: material.value,
      uniqueMarks: note.value,
      desc: note.value || `${brand.value} ${name.value}`,
      tags: [
        { text: category.value, cls: '' },
        { text: subCategory.value, cls: '' },
        { text: brand.value, cls: 'tag-blue' },
        { text: color.value, cls: 'tag-warn' }
      ].filter(t => t.text),
      attrs: [
        { text: category.value, cls: 'tag-ai' },
        { text: subCategory.value, cls: 'tag-ai' },
        { text: brand.value, cls: 'tag-blue' },
        { text: color.value, cls: 'tag-amber' },
        { text: material.value, cls: 'tag-purple' }
      ].filter(a => a.text)
    })
    uni.hideLoading()
    const item = (res && res.data) || {}
    userStore.setRegisteredCount(userStore.state.registeredCount + 1)
    uni.showToast({ title: '登记成功', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/register-success/register-success?id=' + (item.id || '') })
    }, 700)
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}
</script>

<style scoped>
.re-root { background: transparent; }
/* 与 register.vue 保持一致的 content 样式 */
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.section-label { display: block; font-size: 13px; font-weight: 600; color: #2D3748; margin-bottom: 12px; }
.photo-strip {
  display: flex; flex-direction: row; align-items: center; gap: 12px;
  padding-bottom: 4px; overflow-x: auto;
}
.photo-strip::-webkit-scrollbar { display: none; }
.photo-cell { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; margin-right: 12px; }
.photo-thumb {
  width: 80px; height: 80px; border-radius: 12px; background: #F0F3F5;
  border: 1px solid var(--campus-border); display: flex; align-items: center; justify-content: center;
}
.photo-thumb svg { width: 28px; height: 28px; }
.photo-emoji { font-size: 30px; }
.photo-label { font-size: 11px; color: #9AA3AE; text-align: center; margin-top: 4px; }
.photo-cell.add .photo-thumb { border: 2px dashed var(--campus-border); }
.photo-cell.add svg { width: 24px; height: 24px; }

/* 表单卡片 —— 与 register.vue 一致 */
.form-card { padding: 22px 18px; margin-top: 4px; }
.field { margin-bottom: 16px; }
.field-row { display: flex; gap: 12px; }
.field-row .field { flex: 1; }
.field-label { display: block; font-size: 13px; font-weight: 600; color: #2D3748; margin-bottom: 8px; }
.req { color: #EF4444; font-size: 11px; }
.opt { color: #9AA3AE; font-size: 11px; font-weight: 400; }

/* 输入框包裹层 —— 与 register.vue 完全一致（边框/圆角/背景由 wrap 承担）*/
.field-wrap {
  display: flex; align-items: center;
  border: 1px solid var(--campus-border);
  border-radius: 12px; background: #FFF; overflow: hidden;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.field-wrap:focus-within { border-color: var(--campus-primary); box-shadow: 0 0 0 3px rgba(10,186,181,.10); }

/* 原生 input —— 与 register.vue 完全一致（透明、无边框、无干扰属性）*/
.field-input {
  flex: 1; min-width: 0;
  border: none; outline: none; background: transparent;
  padding: 13px 16px; font-size: 15px; color: var(--campus-foreground);
}
.field-input::placeholder { color: #9AA3AE; }

.field-hint { font-size: 11px; color: #9AA3AE; margin-top: 4px; }
.field-hint--warn { color: #F59E0B; margin-top: 6px; }
.brand-suggest { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: -4px 0 16px; }
.brand-suggest__label { font-size: 12px; color: #9AA3AE; }
.brand-suggest__tag {
  font-size: 12px; color: #4A5565; padding: 4px 10px;
  border: 1px solid var(--campus-border); border-radius: 9999px; background: #FFF;
}
.brand-suggest__tag.is-active { color: var(--campus-primary); border-color: var(--campus-primary); background: rgba(10,186,181,.08); }
.divider { margin: 18px 0; }

.save-btn { width: 100%; padding: 14px; border-radius: 12px; font-size: 16px; min-height: 50px; margin-top: 8px; }
.reset { font-size: 13px; color: var(--campus-primary); font-weight: 600; }
</style>
