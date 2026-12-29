<template>
  <view class="page-shell ar-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="AI 识别结果" />
    <view class="content">
      <!-- 置信度 -->
      <view v-if="confidence" class="conf glass-card">
        <view class="conf-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </view>
        <view class="conf-text">
          <view class="conf-label">AI 识别置信度</view>
          <view class="conf-value">{{ confidence }}</view>
          <view class="conf-sub">已自动识别 {{ count }} 项关键信息</view>
        </view>
      </view>
      <view v-else class="conf glass-card">
        <view class="conf-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </view>
        <view class="conf-text">
          <view class="conf-label">AI 识别</view>
          <view class="conf-value">识别完成</view>
        </view>
      </view>

      <!-- 照片 + 识别名 -->
      <view class="layout">
        <view class="photo">
          <svg class="photo-img" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          <text class="photo-label">{{ photos ? "AI 已分析 " + photos + " 张照片" : "AI 识别完成" }}</text>
        </view>
        <view class="info">
          <view class="info-name">{{ result.name }}</view>
          <view class="info-cat">{{ result.subCat }}</view>
          <view class="ai-tag">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            AI 高置信识别
          </view>
        </view>
      </view>

      <!-- 字段 -->
      <view class="fields-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
        识别结果（点击可编辑）
      </view>
      <view class="field-list">
        <view class="field glass-card" v-for="(f, i) in fields" :key="i" @tap="onEdit(f)">
          <text class="field-label">{{ f.label }}</text>
          <text class="field-value" :class="{ 'is-price': f.price }">{{ f.value }}</text>
          <svg class="field-edit" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </view>
      </view>

      <!-- 按钮 -->
      <view class="btns">
        <button class="cta" @tap="onNext">确认信息，下一步</button>
        <button class="cta-outline" @tap="onManual">手动编辑全部信息</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'

// 从路由参数获取 AI 识别结果（由前置页面传入）
const result = reactive({ name: '', brand: '', model: '', subCat: '', type: '', color: '', material: '', price: '0' })

const confidence = ref('')
const count = ref('')
const photos = ref('')

onLoad((options) => {
  if (options.confidence) confidence.value = options.confidence
  if (options.count) count.value = options.count
  if (options.photos) photos.value = options.photos
  if (options.name) result.name = options.name || ''
  if (options.brand) result.brand = options.brand || ''
  if (options.model) result.model = options.model || ''
  if (options.category) { result.type = options.category; result.subCat = options.category }
  if (options.color) result.color = options.color || ''
  if (options.material) result.material = options.material || ''
  if (options.price) result.price = options.price || '0'
})

const fields = computed(() => [
  { label: '品牌型号', value: result.brand + ' ' + result.model },
  { label: '颜色', value: result.color },
  { label: '材质', value: result.material },
  { label: '参考价格', value: '¥' + result.price, price: true },
  { label: '物品类型', value: result.type }
])

const onEdit = (f) => {
  const fieldMap = {
    '品牌型号': 'brand',
    '颜色': 'color',
    '材质': 'material',
    '参考价格': 'price',
    '物品类型': 'type'
  }
  const fieldKey = fieldMap[f.label] || ''
  if (!fieldKey) {
    uni.showToast({ title: '暂不支持编辑此字段', icon: 'none' })
    return
  }
  uni.showModal({
    title: '编辑 ' + f.label,
    content: '当前值：' + f.value + '\n是否前往编辑页面修改？',
    cancelText: '取消',
    confirmText: '去编辑',
    success: (res) => {
      if (res.confirm) {
        const q = [
          'mode=edit_field',
          'field=' + encodeURIComponent(fieldKey),
          'value=' + encodeURIComponent(f.value),
          'name=' + encodeURIComponent(result.name),
          'brand=' + encodeURIComponent(result.brand),
          'model=' + encodeURIComponent(result.model),
          'type=' + encodeURIComponent(result.type),
          'color=' + encodeURIComponent(result.color),
          'material=' + encodeURIComponent(result.material),
          'price=' + encodeURIComponent(result.price)
        ].join('&')
        uni.navigateTo({ url: '/pages/register-edit/register-edit?' + q })
      }
    }
  })
}

// 「确认信息，下一步」：携带 AI 识别结果，register-edit 回填表单供确认
const onNext = () => {
  const q = [
    'mode=ai_confirm',
    'name=' + encodeURIComponent(result.name),
    'brand=' + encodeURIComponent(result.brand),
    'model=' + encodeURIComponent(result.model),
    'type=' + encodeURIComponent(result.type),
    'color=' + encodeURIComponent(result.color),
    'material=' + encodeURIComponent(result.material),
    'price=' + encodeURIComponent(result.price)
  ].join('&')
  uni.navigateTo({ url: '/pages/register-edit/register-edit?' + q })
}

// 「手动编辑全部信息」：明确走手动模式，register-edit 保持空白表单
const onManual = () => uni.navigateTo({ url: '/pages/register-edit/register-edit?mode=manual' })
</script>

<style scoped>
.ar-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px 40px; }

.conf { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: 16px; margin-bottom: 16px; background: linear-gradient(135deg, rgba(34,197,94,.12), rgba(255,255,255,.7)); }
.conf-icon { width: 44px; height: 44px; border-radius: 50%; background: #22C55E; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.conf-text { flex: 1; }
.conf-label { font-size: 11px; color: #6B7685; }
.conf-value { font-size: 20px; font-weight: 700; color: #22C55E; font-family: var(--campus-font-title); }
.conf-sub { font-size: 13px; color: #4A5565; }

.layout { display: flex; gap: 16px; margin-bottom: 20px; }
.photo { width: 110px; flex-shrink: 0; }
.photo-img { width: 110px; height: 110px; border-radius: 16px; background: var(--campus-neutral-100); display: flex; align-items: center; justify-content: center; border: 1px solid var(--campus-border); }
.photo-label { font-size: 11px; color: #9AA3AE; text-align: center; margin-top: 8px; display: block; }
.info { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
.info-name { font-size: 20px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); }
.info-cat { font-size: 13px; color: var(--campus-primary); font-weight: 500; background: rgba(10,186,181,.1); padding: 2px 8px; border-radius: 9999px; width: fit-content; margin-top: 4px; }
.ai-tag { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--campus-primary); background: rgba(10,186,181,.1); padding: 3px 8px; border-radius: 9999px; width: fit-content; margin-top: 8px; }

.fields-title { font-size: 15px; font-weight: 600; color: #2D3748; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
.field-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
.field { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; }
.field-label { font-size: 13px; color: #6B7685; min-width: 64px; flex-shrink: 0; }
.field-value { font-size: 14px; color: #1A202C; font-weight: 500; flex: 1; }
.field-value.is-price { color: var(--campus-primary); }
.field-edit { width: 20px; height: 20px; color: var(--campus-primary); flex-shrink: 0; }

.btns { display: flex; flex-direction: column; gap: 12px; }
.cta { width: 100%; padding: 16px; background: var(--grad-primary); color: #FFF; font-size: 16px; font-weight: 600; border-radius: 12px; min-height: 52px; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 8px 20px rgba(10,186,181,.28); border: none; }
.cta-outline { width: 100%; padding: 16px; background: var(--glass-strong); color: #2D3748; font-size: 16px; font-weight: 500; border-radius: 12px; min-height: 52px; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--glass-border); }
button { border: none; background: none; -webkit-appearance: none; }
</style>
