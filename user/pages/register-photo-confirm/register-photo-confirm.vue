<template>
  <view class="page-shell pc-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="照片确认">
      <template #right>
        <text class="retake" @tap="onRetake">重拍</text>
      </template>
    </app-header>

    <view class="content">
      <scroll-view class="photo-strip" scroll-x="true">
        <view
          v-for="(p, i) in photos"
          :key="i"
          class="strip-item"
          :class="{ active: i === activeIdx }"
          @tap="activeIdx = i"
        >
          <text v-if="p.shot" class="strip-emoji">📸</text>
          <view v-if="p.shot" class="check">
            <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
        </view>
        <view class="strip-item add" @tap="onAdd">
          <svg viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </view>
      </scroll-view>

      <view class="preview glass-card">
        <view class="preview-img">
          <text class="preview-emoji">🖼️</text>
          <text class="preview-label">{{ activeIdx + 1 }}/{{ photos.length }}</text>
        </view>
        <view class="preview-info">
          <text class="preview-title">{{ photos[activeIdx].name }} · 已选中</text>
          <text class="preview-desc">{{ photos[activeIdx].time }} 拍摄</text>
        </view>
      </view>

      <view class="ai-card glass-card">
        <view class="ai-head">
          <view class="ai-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            <text>AI 初步识别</text>
          </view>
          <text class="ai-conf">{{ aiConfidence }}</text>
        </view>
        <view class="ai-row" v-for="(r, i) in aiRows" :key="i">
          <text class="ai-label">{{ r.label }}</text>
          <text class="ai-value" :class="{ accent: r.accent }">{{ r.value }}</text>
        </view>
        <text class="ai-hint">确认照片后可继续编辑物品信息</text>
      </view>

      <view class="btn-row">
        <button class="btn-secondary" @tap="onContinueShot">继续拍照</button>
        <button class="btn-gradient btn-primary" @tap="onConfirm">确认照片</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'

const photos = ref([
  { shot: true, name: '正面照', time: '2026-07-26 14:32' },
  { shot: true, name: '细节照', time: '2026-07-26 14:33' },
  { shot: true, name: '瑕疵照', time: '2026-07-26 14:34' },
  { shot: false, name: '未拍摄', time: '' },
  { shot: false, name: '未拍摄', time: '' },
  { shot: false, name: '未拍摄', time: '' }
])
const activeIdx = ref(0)

const aiRows = ref([])
// 置信度：仅在有真实识别结果时显示，识别前显示"识别中"，避免展示虚假数据
const aiConfidence = ref('识别中')

function nowText () {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

onLoad((options) => {
  // 按上游实际拍摄张数生成照片列表（count 由拍照页传入）
  const count = Number((options && options.count) || 0)
  if (count > 0) {
    const names = ['正面照', '细节照', '瑕疵照', '配件照', '环境照', '其他照']
    photos.value = Array.from({ length: count }, (_, i) => ({
      shot: true, name: names[i % names.length], time: nowText()
    }))
    activeIdx.value = 0
  }
  const rows = []
  if (options.name) rows.push({ label: '物品类型', value: options.name })
  if (options.brand) rows.push({ label: '品牌', value: options.brand })
  if (options.color) rows.push({ label: '颜色', value: options.color })
  if (options.price) rows.push({ label: '预估价值', value: '¥' + options.price, accent: true })
  if (!rows.length) {
    rows.push({ label: '物品类型', value: '待识别' })
  } else {
    // 置信度按识别字段完整度计算（Mock 阶段模拟；真后端由视觉模型输出）
    // 识别出 1 个字段=60%，每多 1 个 +10%，上限 96%
    aiConfidence.value = Math.min(96, 60 + (rows.length - 1) * 10) + '%'
  }
  aiRows.value = rows
})

// 重拍：将当前选中的照片标记为待重拍
const onRetake = () => {
  uni.showModal({
    title: '重新拍摄',
    content: '当前选中的照片将标记为待重拍，确定继续吗？',
    success: (r) => {
      if (!r.confirm) return
      photos.value[activeIdx.value] = { shot: false, name: '待重拍', time: '' }
      uni.showToast({ title: '已标记待重拍', icon: 'none' })
    }
  })
}
const onAdd = () => uni.navigateBack()
// 继续拍照：返回相机页补拍
const onContinueShot = () => uni.navigateBack()
const onConfirm = () => {
  uni.showToast({ title: '照片已确认', icon: 'success' })
  // 将 AI 初步识别结果带入编辑页回填（mode=ai_confirm 触发「确认识别信息」标题+字段预填）
  const ai = aiRows.reduce((acc, r) => { acc[r.label] = r.value; return acc }, {})
  // AI 识别的物品类型 → register-edit 下拉选项映射
  const aiType = ai['物品类型'] || ''
  const typeMap = { '无线蓝牙耳机': '电子产品（耳机、手机、平板等）' }
  const params = [
    'mode=ai_confirm',
    'name=' + encodeURIComponent(aiType),
    'brand=' + encodeURIComponent(ai['品牌'] || ''),
    'type=' + encodeURIComponent(typeMap[aiType] || aiType),
    'color=' + encodeURIComponent(ai['颜色'] || '')
  ].join('&')
  setTimeout(() => uni.navigateTo({ url: '/pages/register-edit/register-edit?' + params }), 600)
}
</script>

<style scoped>
.pc-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.photo-strip { white-space: nowrap; padding: 8px 6px 16px 14px; }
.photo-strip::-webkit-scrollbar { display: none; }
.strip-item {
  display: inline-flex; align-items: center; justify-content: center;
  width: 72px; height: 72px; border-radius: 12px; flex-shrink: 0;
  border: 2px solid var(--campus-border); background: #F0F3F5;
  position: relative; margin-right: 8px;
  vertical-align: top; overflow: hidden;
}
.strip-item.active { border-color: var(--campus-primary); }
.strip-item.add { border-style: dashed; }
.strip-item.add svg { width: 20px; height: 20px; color: #9AA3AE; }
.strip-emoji { font-size: 26px; }
.check {
  position: absolute; top: 4px; right: 4px; width: 16px; height: 16px;
  border-radius: 50%; background: var(--campus-primary);
  display: flex; align-items: center; justify-content: center;
}
.check svg { width: 10px; height: 10px; }

.preview { border-radius: 16px; overflow: hidden; margin-bottom: 14px; }
.preview-img {
  width: 100%; aspect-ratio: 4/3; background: #F0F3F5;
  display: flex; align-items: center; justify-content: center; position: relative;
}
.preview-emoji { font-size: 56px; }
.preview-label {
  position: absolute; bottom: 8px; right: 8px;
  background: rgba(0,0,0,.5); color: #FFF; font-size: 11px; padding: 2px 8px; border-radius: 8px;
}
.preview-info { padding: 14px; }
.preview-title { font-size: 13px; font-weight: 600; color: #2D3748; }
.preview-desc { font-size: 11px; color: #9AA3AE; margin-top: 4px; }

.ai-card { border-radius: 16px; padding: 18px; margin-bottom: 20px; }
.ai-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.ai-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--campus-primary); background: rgba(10,186,181,.10); padding: 5px 10px; border-radius: 9999px; }
.ai-badge svg { width: 14px; height: 14px; }
.ai-conf { font-size: 14px; font-weight: 700; color: #22C55E; }
.ai-row { display: flex; justify-content: space-between; align-items: center; padding: 11px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.ai-row:last-of-type { border-bottom: none; }
.ai-label { font-size: 13px; color: #6B7685; }
.ai-value { font-size: 13px; font-weight: 600; color: #2D3748; }
.ai-value.accent { color: var(--campus-primary); }
.ai-hint { font-size: 11px; color: #9AA3AE; margin-top: 8px; text-align: center; }

.btn-row { display: flex; gap: 12px; }
.btn-secondary {
  flex: 1; padding: 13px; border-radius: 12px; font-size: 15px; font-weight: 600;
  color: var(--campus-primary); background: rgba(10,186,181,.10); min-height: 48px;
  display: flex; align-items: center; justify-content: center;
}
.btn-primary { flex: 2; padding: 13px; border-radius: 12px; font-size: 15px; font-weight: 600; min-height: 48px; display: flex; align-items: center; justify-content: center; }
.retake { font-size: 13px; color: var(--campus-primary); font-weight: 600; }
</style>
