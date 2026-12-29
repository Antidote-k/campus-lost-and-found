<template>
  <view class="page-shell ucf-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="确认上传" />

    <view class="content">
      <view class="photo-preview">
        <view class="photo-placeholder">
          <text class="photo-emoji">🖼️</text>
          <text class="photo-ph">物品照片预览</text>
        </view>
        <text class="photo-tag">AI 识别完成</text>
        <view class="retake-btn" @tap="onRetake">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          重拍
        </view>
      </view>

      <view class="ai-card glass-card">
        <view class="ai-head">
          <view class="ai-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            AI 识别结果
          </view>
        </view>
        <view class="ai-grid">
          <view class="ai-item" v-for="(r, i) in aiRows" :key="i">
            <text class="ai-label">{{ r.label }}</text>
            <text class="ai-value" :class="{ accent: r.accent }">{{ r.value }}</text>
          </view>
        </view>
      </view>

      <view class="location glass-card">
        <view class="location-head">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <text class="location-title">拾取地点</text>
        </view>
        <app-picker v-model="location" :options="locationOptions" placeholder="请选择拾取地点" />
        <view class="location-hint">
          <svg viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          已自动获取当前位置，可手动修改
        </view>
      </view>

      <view class="action-section">
        <button class="btn-gradient btn-primary" @tap="onConfirm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          确认上传
        </button>
        <button class="btn-secondary" @tap="onCancel">取消</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'
import AppPicker from '../../components/app-picker.vue'
import { createUpload } from '../../api/upload'

const location = ref('')
const locationOptions = [
  '图书馆 B栋 2楼自习区', '教学楼 A栋 1楼大厅', '食堂 一楼入口',
  '宿舍楼 3号楼大厅', '体育馆 更衣室', '其他（自定义输入）'
]
// AI 识别结果：从拍照页面路由参数接收
import { onLoad } from '@dcloudio/uni-app'
const aiType = ref('')
const aiRows = ref([])

onLoad((q) => {
  const rows = []
  if (q?.name) rows.push({ label: '物品类型', value: q.name })
  if (q?.brand) rows.push({ label: '品牌', value: q.brand })
  if (q?.model) rows.push({ label: '型号', value: q.model })
  if (q?.color) rows.push({ label: '颜色', value: q.color })
  if (q?.price) rows.push({ label: '预估价值', value: '¥' + q.price, accent: true })
  if (!rows.length) rows.push({ label: '物品类型', value: '待识别' })
  aiType.value = q?.category || q?.name || '物品'
  aiRows.value = rows
})

const onRetake = () => uni.navigateTo({ url: '/pages/upload-camera/upload-camera' })
const onConfirm = async () => {
  if (!location.value) {
    return uni.showToast({ title: '请先选择拾取地点', icon: 'none' })
  }
  uni.showLoading({ title: '发布中' })
  try {
    // 由 AI 识别结果动态构建物品信息（不再硬编码为校园卡）
    const attrToTag = ['颜色', '品牌', '型号']
    const tags = []
    const attrs = []
    aiRows.value.forEach(r => {
      if (!r.value || r.value === '待识别') return
      attrs.push({ text: r.value, cls: 'tag-ai' })
      if (attrToTag.includes(r.label)) tags.push({ text: r.value, cls: 'tag-blue' })
    })
    if (!tags.length) tags.push({ text: aiType.value || '物品', cls: '' })
    const res = await createUpload({
      name: aiType.value || '待识别物品',
      emoji: '📦',
      category: aiType.value || '其他',
      location: location.value,
      tags: tags,
      attrs: attrs,
      desc: '我捡到并已发布到公共池'
    })
    const id = (res && res.data && res.data.id) || ''
    uni.hideLoading()
    uni.redirectTo({ url: '/pages/upload-success/upload-success?id=' + id })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '发布失败，请重试', icon: 'none' })
  }
}
const onCancel = () => uni.navigateBack()
</script>

<style scoped>
.ucf-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.photo-preview { width: 100%; border-radius: 16px; overflow: hidden; margin-bottom: 18px; border: 1px solid var(--campus-border); position: relative; }
.photo-placeholder { width: 100%; height: 220px; background: linear-gradient(135deg, #E4E8EC, #F0F3F5); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.photo-emoji { font-size: 44px; }
.photo-ph { font-size: 13px; color: #9AA3AE; }
.photo-tag { position: absolute; top: 12px; right: 12px; background: rgba(0,0,0,.5); color: #FFF; font-size: 11px; font-weight: 500; padding: 4px 10px; border-radius: 9999px; }
.retake-btn { position: absolute; bottom: 12px; right: 12px; background: rgba(255,255,255,.9); border-radius: 10px; padding: 8px 14px; font-size: 13px; font-weight: 500; color: #2D3748; display: flex; align-items: center; gap: 4px; }
.retake-btn svg { width: 16px; height: 16px; }

.ai-card { border-radius: 16px; padding: 18px; margin-bottom: 16px; }
.ai-head { margin-bottom: 14px; }
.ai-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: var(--campus-primary); background: rgba(10,186,181,.10); padding: 4px 10px; border-radius: 9999px; }
.ai-badge svg { width: 12px; height: 12px; }
.ai-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ai-item { background: #F7F9FA; border-radius: 12px; padding: 14px; }
.ai-label { font-size: 11px; color: #9AA3AE; display: block; margin-bottom: 4px; }
.ai-value { font-size: 15px; font-weight: 600; color: #2D3748; }
.ai-value.accent { color: var(--campus-primary); }

.location { border-radius: 16px; padding: 18px; margin-bottom: 22px; }
.location-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.location-head svg { width: 18px; height: 18px; }
.location-title { font-size: 15px; font-weight: 600; color: #2D3748; }
.location-hint { font-size: 12px; color: #9AA3AE; margin-top: 8px; display: flex; align-items: center; gap: 4px; }
.location-hint svg { width: 14px; height: 14px; }

.action-section { display: flex; flex-direction: column; gap: 10px; }
.btn-primary { width: 100%; padding: 12px 20px; border-radius: 12px; font-size: 15px; font-weight: 600; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-primary svg { width: 18px; height: 18px; flex-shrink: 0; }
.btn-secondary { width: 100%; padding: 10px 20px; border-radius: 12px; font-size: 14px; font-weight: 500; background: #FFF; color: #6B7685; border: 1.5px solid var(--campus-border); min-height: 40px; display: flex; align-items: center; justify-content: center; }
</style>
