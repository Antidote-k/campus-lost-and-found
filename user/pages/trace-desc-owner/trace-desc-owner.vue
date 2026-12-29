<template>
  <view class="page-shell tdo-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="描述失物特征" />

    <view class="content">
      <view class="tdo-ai">
        <view class="tdo-ai__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 014 4c0 1.95-1.4 3.58-3.25 3.93L12 22"/><path d="M12 2a4 4 0 00-4 4c0 1.95 1.4 3.58 3.25 3.93"/><path d="M4.93 4.93l2.83 2.83"/><path d="M19.07 4.93l-2.83 2.83"/><path d="M12 8v0"/></svg>
        </view>
        <view class="tdo-ai__text">
          <view class="tdo-ai__title">AI将根据您的描述生成鉴别问卷</view>
          <view class="tdo-ai__sub">描述越详细，AI生成的问卷越精准，找回概率越高</view>
        </view>
      </view>

      <view class="tdo-intro">请从以下四个维度详细描述你的物品特征，帮助AI生成精准匹配问卷。</view>

      <view v-if="hasItem" class="soft-card tdo-params">
        <view class="tdo-params__head">
          <view class="tdo-params__icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </view>
          <text class="tdo-params__title">AI识别物品参数</text>
          <text class="tdo-params__auto">自动识别</text>
        </view>
        <view class="tdo-params__grid">
          <view class="tdo-param" v-for="(p, i) in params" :key="i">
            <text class="tdo-param__label">{{ p.label }}</text>
            <text class="tdo-param__value">{{ p.value }}</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-guide" style="padding:32px 0;text-align:center;"><text style="font-size:14px;color:#9AA3AE;">暂无识别信息</text></view>

      <view class="soft-card tdo-dim" v-for="dim in dimensions" :key="dim.key">
        <view class="tdo-dim__head">
          <view :class="['tdo-dim__icon', 'ic--' + dim.key]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
          </view>
          <view class="tdo-dim__info">
            <text class="tdo-dim__name">{{ dim.name }}</text>
            <text class="tdo-dim__hint">{{ dim.hint }}</text>
          </view>
        </view>

        <!-- 结构化输入：部位 + 类型 -->
        <view class="tdo-dim__pickers">
          <picker class="tdo-picker" mode="selector" :range="locationOptions" :value="getLocIndex(dim.location)" @change="(e) => dim.location = locationOptions[e.detail.value]">
            <view class="tdo-picker__trigger" :class="{ 'tdo-picker__trigger--filled': dim.location }">
              <text>{{ dim.location || '选择部位' }}</text>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </view>
          </picker>
          <picker class="tdo-picker" mode="selector" :range="typeOptions" :value="getTypeIndex(dim.type)" @change="(e) => dim.type = typeOptions[e.detail.value]">
            <view class="tdo-picker__trigger" :class="{ 'tdo-picker__trigger--filled': dim.type }">
              <text>{{ dim.type || '选择类型' }}</text>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </view>
          </picker>
        </view>

        <!-- 详细描述 -->
        <textarea class="tdo-dim__textarea" v-model="dim.detail" placeholder="补充具体描述（选填）" maxlength="100" />
        <view class="tdo-count">{{ dim.detail.length }} / 100</view>
      </view>

      <button class="btn-gradient tdo-cta" @tap="submit">提交并生成问卷</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, updateTraceDesc } from '../../api/publicPool'
import { classifyAllFeatures, hasSufficientDistinctive } from '../../utils/featureClassifier.js'

const params = ref([])
const hasItem = ref(true)
const itemId = ref('')

const locationOptions = ['', '正面', '背面', '底部', '侧面', '内部', '边缘', '不确定']
const typeOptions = ['', '划痕', '裂纹', '磨损', '凹陷', '掉漆', '贴纸', '刻字', '褪色', '氧化', '其他']

const dimensions = ref([
  { key: 'appearance', name: '外观特征', hint: '颜色、材质、形状、尺寸等', location: '', type: '', detail: '' },
  { key: 'accessory', name: '附加物', hint: '配件、装饰、贴纸、挂件等', location: '', type: '', detail: '' },
  { key: 'function', name: '功能特征', hint: '特殊功能、故障、按键、锁屏等', location: '', type: '', detail: '' },
  { key: 'location', name: '丢失位置', hint: '最后一次使用/看到的地点', location: '', type: '', detail: '' }
])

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

onLoad(async (query) => {
  const qid = (query && query.itemId) || ''
  itemId.value = qid
  if (!qid) { hasItem.value = false; return }
  try {
    const res = await getDetail(qid)
    const d = res?.data
    if (!d) { hasItem.value = false; return }
    const rows = []
    if (d.category) rows.push({ label: '物品类型', value: d.category })
    if (d.color) rows.push({ label: '颜色', value: d.color })
    if (d.brand) rows.push({ label: '品牌', value: d.brand })
    if (d.material) rows.push({ label: '材质', value: d.material })
    if (d.place) rows.push({ label: '拾取地点', value: d.place })
    if (d.tags && d.tags.length) rows.push({ label: '特征标记', value: d.tags.map(t => t.text || t).join('、') })
    params.value = rows
  } catch (_) { hasItem.value = false }
})

async function submit () {
  const desc = serializeDimensions()

  // 持久化到池内物品
  if (itemId.value && desc) {
    try {
      await updateTraceDesc(itemId.value, desc)
    } catch (_) { /* 非致命 */ }
  }

  // 区分度分级检查
  const result = classifyAllFeatures(dimensions.value)
  const check = hasSufficientDistinctive(result.features)

  if (!check.sufficient) {
    uni.showToast({ title: '建议补充更多独有痕迹', icon: 'none', duration: 2000 })
    uni.showModal({
      title: '区分度不足',
      content: '建议补充更多独有痕迹。' + check.message + '\n是否继续生成问卷？',
      cancelText: '重新描述',
      confirmText: '继续提交',
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({
            url: '/pages/questionnaire-owner/questionnaire-owner?role=owner&description=' + encodeURIComponent(desc) + (itemId.value ? '&itemId=' + itemId.value : '')
          })
        }
        // "重新描述" → 留在当前页
      }
    })
  } else {
    uni.navigateTo({
      url: '/pages/questionnaire-owner/questionnaire-owner?role=owner&description=' + encodeURIComponent(desc) + (itemId.value ? '&itemId=' + itemId.value : '')
    })
  }
}
</script>

<style scoped>
.tdo-root { background: var(--grad-fresh, #F2F5F7); }

.tdo-ai { display: flex; align-items: center; gap: 10px; margin: 4px 0 16px; padding: 14px 16px; background: linear-gradient(135deg, rgba(10,186,181,.08), rgba(59,130,246,.06)); border: 1px solid var(--campus-primary-soft, rgba(10,186,181,.15)); border-radius: var(--radius-lg, 14px); }
.tdo-ai__icon { width: 36px; height: 36px; border-radius: 10px; background: var(--campus-primary-soft, rgba(10,186,181,.12)); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.tdo-ai__title { font-size: 13px; font-weight: 600; color: var(--campus-primary, var(--campus-primary)); margin-bottom: 2px; }
.tdo-ai__sub { font-size: 12px; color: var(--campus-muted-foreground, #6B7685); line-height: 1.5; }

.tdo-intro { font-size: 13px; color: var(--campus-neutral-400, #9AA3AE); line-height: 1.6; margin: 0 4px 16px; }

.tdo-params { padding: 16px; margin-bottom: 16px; }
.tdo-params__head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.tdo-params__icon { width: 28px; height: 28px; border-radius: 8px; background: var(--campus-primary-soft, rgba(10,186,181,.1)); display: flex; align-items: center; justify-content: center; }
.tdo-params__title { font-size: 14px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); }
.tdo-params__auto { margin-left: auto; font-size: 11px; color: var(--campus-primary, var(--campus-primary)); background: var(--campus-primary-soft, rgba(10,186,181,.08)); padding: 2px 8px; border-radius: 6px; }
.tdo-params__grid { display: flex; flex-wrap: wrap; gap: 8px; }
.tdo-param { background: var(--campus-neutral-50, #F7F9FA); border-radius: 10px; padding: 10px 14px; flex: 1; min-width: 100px; box-sizing: border-box; }
.tdo-param__label { display: block; font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); margin-bottom: 4px; }
.tdo-param__value { display: block; font-size: 14px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); }

.tdo-dim { padding: 16px; margin-bottom: 12px; }
.tdo-dim__head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.tdo-dim__icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.ic--appearance { background: var(--campus-primary-soft, rgba(10,186,181,.1)); color: var(--campus-primary, var(--campus-primary)); }
.ic--accessory { background: var(--campus-state-info-soft, rgba(59,130,246,.1)); color: var(--campus-state-info, #3B82F6); }
.ic--function { background: var(--campus-state-warning-soft, rgba(245,158,11,.1)); color: var(--campus-state-warning, #F59E0B); }
.ic--location { background: rgba(139,92,246,.1); color: #8B5CF6; }
.tdo-dim__info { display: flex; flex-direction: column; }
.tdo-dim__name { font-size: 15px; font-weight: 600; color: var(--campus-card-foreground, #2D3748); }
.tdo-dim__hint { font-size: 11px; color: var(--campus-neutral-300, #CDD3D9); margin-top: 1px; }

/* 结构化选择器区域 */
.tdo-dim__pickers { display: flex; gap: 10px; margin-bottom: 10px; }
.tdo-picker { flex: 1; }
.tdo-picker__trigger { display: flex; align-items: center; justify-content: space-between; height: 40px; padding: 0 12px; background: var(--campus-neutral-50, #F7F9FA); border: 1px solid var(--campus-border, #E4E8EC); border-radius: 10px; font-size: 13px; color: var(--campus-neutral-300, #CDD3D9); box-sizing: border-box; }
.tdo-picker__trigger--filled { color: var(--campus-card-foreground, #2D3748); border-color: var(--campus-primary, #0ABAB5); background: var(--campus-primary-soft, rgba(10,186,181,.06)); }

.tdo-dim__textarea { width: 100%; min-height: 68px; background: var(--campus-neutral-50, #F7F9FA); border: 1px solid var(--campus-border, #E4E8EC); border-radius: 10px; padding: 12px; font-size: 14px; color: var(--campus-card-foreground, #2D3748); line-height: 1.6; box-sizing: border-box; }
.tdo-dim__textarea::placeholder { color: var(--campus-neutral-300, #CDD3D9); }
.tdo-count { text-align: right; font-size: 11px; color: var(--campus-neutral-300, #CDD3D9); margin-top: 6px; }

.tdo-cta { width: 100%; padding: 14px; margin-top: 12px; }
.bottom-space { height: 24px; }
</style>
