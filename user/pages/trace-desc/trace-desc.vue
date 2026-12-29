<template>
  <view class="page-shell td-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="痕迹描述" />

    <view class="content">
      <view class="td-steps">
        <view class="td-steps__track">
          <view v-for="(s, i) in steps" :key="i" :class="['td-steps__dot', { 'is-active': s.active }]"></view>
        </view>
        <view class="td-steps__labels">
          <text v-for="(s, i) in steps" :key="i" :class="['td-steps__label', { 'is-active': s.active }]">{{ s.label }}</text>
        </view>
      </view>

      <view class="td-title">描述物品痕迹</view>
      <view class="td-desc">记录物品的独有特征，帮助失主精准辨认。越详细，匹配越准确。</view>

      <view class="soft-card td-dim" v-for="dim in dimensions" :key="dim.key">
        <view class="td-dim__head">
          <view :class="['td-dim__icon', 'ic--' + dim.key]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
          </view>
          <view class="td-dim__info">
            <text class="td-dim__name">{{ dim.name }}</text>
            <text class="td-dim__hint">{{ dim.hint }}</text>
          </view>
        </view>

        <!-- 结构化输入：部位 + 类型 -->
        <view class="td-dim__pickers">
          <picker class="td-picker" mode="selector" :range="locationOptions" :value="getLocIndex(dim.location)" @change="(e) => dim.location = locationOptions[e.detail.value]">
            <view class="td-picker__trigger" :class="{ 'td-picker__trigger--filled': dim.location }">
              <text>{{ dim.location || '选择部位' }}</text>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </view>
          </picker>
          <picker class="td-picker" mode="selector" :range="typeOptions" :value="getTypeIndex(dim.type)" @change="(e) => dim.type = typeOptions[e.detail.value]">
            <view class="td-picker__trigger" :class="{ 'td-picker__trigger--filled': dim.type }">
              <text>{{ dim.type || '选择类型' }}</text>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </view>
          </picker>
        </view>

        <!-- 详细描述 -->
        <textarea class="td-dim__textarea" v-model="dim.detail" placeholder="补充具体描述（选填）" maxlength="100" />
        <view class="td-dim__foot">
          <text class="td-tag">选填</text>
          <text class="td-count">{{ dim.detail.length }} / 100</text>
        </view>
      </view>

      <view class="td-tip">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        <text>详细的痕迹描述可以让匹配准确率提升 <text class="td-tip__hl">35%</text>，帮助失主快速确认物品归属。</text>
      </view>

      <button class="btn-gradient td-cta" @tap="submit">下一步：确认提交</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { updateTraceDesc } from '../../api/publicPool.js'
import { classifyAllFeatures, hasSufficientDistinctive } from '../../utils/featureClassifier.js'

const steps = [
  { label: '拍照' }, { label: '确认' }, { label: 'AI识别' }, { label: '校验' },
  { label: '痕迹', active: true }, { label: '发布' }, { label: '标记' }, { label: '监控' }
]

const locationOptions = ['', '正面', '背面', '底部', '侧面', '内部', '边缘', '不确定']
const typeOptions = ['', '划痕', '裂纹', '磨损', '凹陷', '掉漆', '贴纸', '刻字', '褪色', '氧化', '其他']

const dimensions = ref([
  { key: 'scratch', name: '划痕与损伤', hint: '可见的物理损伤，如划痕、裂纹、凹陷', location: '', type: '', detail: '' },
  { key: 'wear', name: '磨损与老化', hint: '使用痕迹，如褪色、包浆、边缘磨损', location: '', type: '', detail: '' },
  { key: 'mark', name: '自定义标记', hint: '贴纸、刻字、涂鸦等个人化标记', location: '', type: '', detail: '' },
  { key: 'other', name: '其他特征', hint: '气味、声音、重量、手感等特殊描述', location: '', type: '', detail: '' }
])

const itemId = ref('')

function getLocIndex(val) {
  const idx = locationOptions.indexOf(val)
  return idx >= 0 ? idx : 0
}

function getTypeIndex(val) {
  const idx = typeOptions.indexOf(val)
  return idx >= 0 ? idx : 0
}

function serializeDimensions() {
  return JSON.stringify(
    Object.fromEntries(
      dimensions.value.map(d => [d.key, { location: d.location, type: d.type, detail: d.detail }])
    )
  )
}

onLoad((options) => {
  if (options && options.id) {
    itemId.value = options.id
  }
})

async function submit () {
  if (!itemId.value) {
    uni.showToast({ title: '物品信息缺失', icon: 'none' })
    return
  }
  try {
    const desc = serializeDimensions()
    await updateTraceDesc(itemId.value, desc)

    // 区分度分级检查
    const result = classifyAllFeatures(dimensions.value)
    const check = hasSufficientDistinctive(result.features)

    if (!check.sufficient) {
      uni.showToast({ title: '建议补充更多独有痕迹', icon: 'none', duration: 2000 })
      uni.showModal({
        title: '区分度不足',
        content: '建议补充更多独有痕迹。' + check.message + '\n是否继续提交？',
        cancelText: '重新描述',
        confirmText: '继续提交',
        success: (res) => {
          if (res.confirm) {
            // 继续提交
            uni.showToast({ title: '提交成功', icon: 'success' })
            setTimeout(() => uni.navigateBack(), 600)
          } else {
            // 留在当前页重新描述
          }
        }
      })
    } else {
      uni.showToast({ title: '提交成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    }
  } catch (e) {
    uni.showToast({ title: '提交失败，请重试', icon: 'none' })
  }
}
</script>

<style scoped>
.td-root { background: var(--grad-fresh, #F2F5F7); }

.td-steps { margin: 8px 0 20px; }
.td-steps__track { display: flex; align-items: center; justify-content: center; gap: 8px; }
.td-steps__dot { width: 32px; height: 6px; border-radius: 9999px; background: var(--campus-neutral-200, #E4E8EC); }
.td-steps__dot.is-active { width: 48px; background: var(--campus-primary, var(--campus-primary)); }
.td-steps__labels { display: flex; justify-content: space-between; margin-top: 8px; }
.td-steps__label { font-size: 10px; color: var(--campus-neutral-400, #9AA3AE); width: 40px; text-align: center; }
.td-steps__label.is-active { color: var(--campus-primary, var(--campus-primary)); font-weight: 600; }

.td-title { font-size: 24px; font-weight: 700; color: var(--campus-foreground, #1A202C); letter-spacing: -0.02em; margin-bottom: 8px; }
.td-desc { font-size: 13px; color: var(--campus-neutral-400, #9AA3AE); line-height: 1.6; margin-bottom: 20px; }

.td-dim { padding: 16px; margin-bottom: 12px; }
.td-dim__head { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.td-dim__icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ic--scratch { background: var(--campus-state-error-soft, rgba(239,68,68,.1)); color: var(--campus-state-error, #EF4444); }
.ic--wear { background: var(--campus-state-warning-soft, rgba(245,158,11,.1)); color: var(--campus-state-warning, #F59E0B); }
.ic--mark { background: var(--campus-primary-soft, rgba(10,186,181,.1)); color: var(--campus-primary, var(--campus-primary)); }
.ic--other { background: var(--campus-state-info-soft, rgba(59,130,246,.1)); color: var(--campus-state-info, #3B82F6); }
.td-dim__info { display: flex; flex-direction: column; }
.td-dim__name { font-size: 15px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); }
.td-dim__hint { font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); margin-top: 2px; }

/* 结构化选择器区域 */
.td-dim__pickers { display: flex; gap: 10px; margin-bottom: 10px; }
.td-picker { flex: 1; }
.td-picker__trigger { display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 12px; background: var(--campus-neutral-50, #F7F9FA); border: 1px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-md, 12px); font-size: 13px; color: var(--campus-neutral-400, #9AA3AE); box-sizing: border-box; }
.td-picker__trigger--filled { color: var(--campus-foreground, #1A202C); border-color: var(--campus-primary, #0ABAB5); background: var(--campus-primary-soft, rgba(10,186,181,.06)); }

.td-dim__textarea { width: 100%; min-height: 68px; background: var(--campus-neutral-50, #F7F9FA); border: 1px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-md, 12px); padding: 12px; font-size: 13px; line-height: 1.45; color: var(--campus-foreground, #1A202C); box-sizing: border-box; }
.td-dim__textarea::placeholder { color: var(--campus-neutral-400, #9AA3AE); }
.td-dim__foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
.td-tag { font-size: 11px; color: var(--campus-muted-foreground, #6B7685); background: var(--campus-muted, #F0F3F5); padding: 2px 8px; border-radius: 9999px; }
.td-count { font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); }

.td-tip { display: flex; gap: 12px; align-items: flex-start; background: var(--campus-primary-soft, rgba(10,186,181,.1)); border-radius: var(--radius-md, 12px); padding: 16px; margin: 4px 0 24px; }
.td-tip svg { width: 20px; height: 20px; color: var(--campus-primary, var(--campus-primary)); flex-shrink: 0; margin-top: 1px; }
.td-tip text { font-size: 13px; color: var(--campus-neutral-600, #4A5565); line-height: 1.45; }
.td-tip__hl { color: var(--campus-primary, var(--campus-primary)); font-weight: 600; }

.td-cta { width: 100%; padding: 16px; }
.bottom-space { height: 24px; }
</style>
