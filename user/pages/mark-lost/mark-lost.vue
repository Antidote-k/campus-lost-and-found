<template>
  <view class="page-shell ml-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="标记丢失" />

    <view class="content">
      <view class="item-preview soft-card">
        <view class="item-thumb">{{ item.emoji || '📦' }}</view>
        <view class="item-info">
          <text class="item-name">{{ item.name || '物品' }}</text>
          <text class="item-meta">{{ [item.brand, item.color].filter(Boolean).join(' | ') || item.category || '未填写' }}</text>
        </view>
      </view>

      <view class="form-card soft-card">
        <view class="field">
          <text class="field-label">丢失时间</text>
          <view class="field-picker" @tap="!timeUnsure && pickTime()">
            <text :class="{ 'text-muted': timeUnsure }">{{ timeUnsure ? '不确定' : lostTimeLabel }}</text>
            <svg v-if="!timeUnsure" class="picker-arrow" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </view>
          <view class="checkbox-row" @tap="toggleTimeUnsure">
            <view class="checkbox" :class="{ checked: timeUnsure }">
              <svg v-if="timeUnsure" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </view>
            <text class="checkbox-text">我不确定具体时间</text>
          </view>
        </view>

        <view class="field">
          <text class="field-label">丢失地点</text>
          <app-picker v-model="location" :options="locationOptions" placeholder="请选择丢失地点" />
        </view>

        <view class="checkbox-row" @tap="unsure = !unsure">
          <view class="checkbox" :class="{ checked: unsure }">
            <svg v-if="unsure" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
          <text class="checkbox-text">我不确定具体地点</text>
        </view>
      </view>

      <view class="ai-explain">
        <text class="ai-explain-title">🤖 AI 监控说明</text>
        <view class="ai-bullet" v-for="(b, i) in bullets" :key="i">
          <text class="ai-bullet-num">{{ i + 1 }}</text>
          <text class="ai-bullet-text">{{ b }}</text>
        </view>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="submit-btn" @tap="onSubmit">确认标记丢失</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import AppPicker from '../../components/app-picker.vue'
import { getDetail, markLost } from '../../api/items'

const lostTime = ref('') // 存储格式 'YYYY-MM-DD HH:mm'
const lostTimeLabel = ref('请选择丢失时间')
const timeUnsure = ref(false)
const location = ref('')
const unsure = ref(false)
const itemId = ref('')
const item = ref({})

const locationOptions = [
  '图书馆三楼', '教学楼A栋', '食堂一楼', '体育馆',
  '学生宿舍', '实验楼', '行政楼'
]
const bullets = [
  '系统将在公共池中自动搜索与您物品特征相似的拾取物',
  '新上传的拾取物也会实时与您丢失的物品进行比对',
  '匹配成功后将通过消息通知您，请保持关注'
]

onLoad(async (query) => {
  const id = query && query.id
  if (!id) return
  itemId.value = id
  const res = await getDetail(id)
  item.value = (res && res.data) || {}
})

// 时间选择：先选日期相对范围，再选具体时间
const timeRangeOptions = ['今天', '昨天', '前天', '本周内', '上周', '更早']
function pickTime() {
  uni.showActionSheet({
    itemList: timeRangeOptions,
    success: (res) => {
      const range = timeRangeOptions[res.tapIndex]
      // 选了范围后再让用户选具体时间
      const now = new Date()
      let base = now
      if (range === '昨天') base = new Date(now - 86400000)
      else if (range === '前天') base = new Date(now - 172800000)
      else if (range === '本周内' || range === '上周' || range === '更早') {
        // 对于宽泛范围，直接使用该标签作为显示
        lostTime.value = range
        lostTimeLabel.value = range
        return
      }
      // 今天/昨天/前天 → 弹出时间选择器
      const y = base.getFullYear()
      const m = String(base.getMonth() + 1).padStart(2, '0')
      const d = String(base.getDate()).padStart(2, '0')
      uni.showActionSheet({
        itemList: Array.from({ length: 24 }, (_, i) =>
          `${String(i).padStart(2, '0')}:00 ~ ${String(i).padStart(2, '0')}:59`
        ),
        success: (r) => {
          const h = r.tapIndex
          lostTime.value = `${y}-${m}-${d} ${String(h).padStart(2, '0')}:00`
          lostTimeLabel.value = `${range} ${String(h).padStart(2, '0')}:00`
        }
      })
    }
  })
}

function toggleTimeUnsure() {
  timeUnsure.value = !timeUnsure.value
  if (timeUnsure.value) {
    lostTime.value = ''
    lostTimeLabel.value = '不确定'
  } else {
    lostTimeLabel.value = '请选择丢失时间'
  }
}

const onSubmit = async () => {
  if (!location.value && !unsure.value) {
    uni.showToast({ title: '请选择或勾选地点', icon: 'none' })
    return
  }
  if (!timeUnsure.value && !lostTime.value) {
    uni.showToast({ title: '请选择丢失时间或勾选不确定', icon: 'none' })
    return
  }
  uni.showLoading({ title: '提交中...' })
  try {
    await markLost(itemId.value, {
      lostTime: timeUnsure.value ? '不确定' : lostTime.value,
      lostPlace: unsure.value ? '不确定具体地点' : location.value
    })
    uni.hideLoading()
    uni.showToast({ title: '已标记丢失，AI 监控已启动', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/mark-lost-success/mark-lost-success?id=' + itemId.value })
    }, 700)
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}
</script>

<style scoped>
.ml-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px calc(110px + env(safe-area-inset-bottom)); }

.item-preview { display: flex; gap: 14px; padding: 14px; align-items: center; margin-bottom: 16px; }
.item-thumb { width: 56px; height: 56px; border-radius: 12px; background: #ECFDF5; display: flex; align-items: center; justify-content: center; font-size: 28px; flex-shrink: 0; }
.item-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.item-name { font-size: 15px; font-weight: 600; color: #2D3748; }
.item-meta { font-size: 12px; color: #9AA3AE; margin-top: 2px; }

.form-card { padding: 18px; margin-bottom: 16px; }
.field { margin-bottom: 18px; }
.field-label { display: block; font-size: 13px; font-weight: 500; color: #2D3748; margin-bottom: 8px; }
.field-display {
  padding: 13px 14px; font-size: 15px; color: #2D3748;
  border: 1px solid var(--campus-border); border-radius: 12px; background: #F7F9FA;
}
.field-picker {
  display: flex; align-items: center; justify-content: space-between;
  padding: 13px 14px; font-size: 15px; color: #2D3748;
  border: 1px solid var(--campus-border); border-radius: 12px; background: #F7F9FA;
}
.field-picker .picker-arrow { width: 18px; height: 18px; flex-shrink: 0; }
.text-muted { color: #9AA3AE !important; }
.field-hint { font-size: 11px; color: #9AA3AE; margin-top: 6px; }

.checkbox-row { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
.checkbox {
  width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid var(--campus-neutral-300);
  background: #FFF; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.checkbox svg { width: 12px; height: 12px; }
.checkbox.checked { background: var(--campus-primary); border-color: var(--campus-primary); }
.checkbox-text { font-size: 13px; color: #6B7685; }

.ai-explain {
  margin: 0 2px 16px; padding: 18px; border-radius: 16px;
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1 50%, #088F8B); color: #FFF;
  position: relative; overflow: hidden;
}
.ai-explain::after { content: ''; position: absolute; bottom: -30px; right: -30px; width: 100px; height: 100px; border-radius: 50%; background: rgba(255,255,255,.06); }
.ai-explain-title { font-size: 15px; font-weight: 600; color: #FFF; display: block; margin-bottom: 12px; }
.ai-bullet { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 8px; font-size: 13px; color: rgba(255,255,255,.92); line-height: 1.5; }
.ai-bullet:last-child { margin-bottom: 0; }
.ai-bullet-num { width: 20px; height: 20px; border-radius: 50%; background: rgba(255,255,255,.2); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; flex-shrink: 0; margin-top: 1px; }

.action-bar {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 480px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: var(--glass-strong); border-top: 1px solid var(--glass-border);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); z-index: 50;
}
.submit-btn { width: 100%; display: flex; align-items: center; justify-content: center; padding: 14px; border-radius: 12px; background: var(--campus-primary); color: #FFF; font-size: 15px; font-weight: 600; min-height: 50px; box-shadow: 0 4px 16px rgba(10,186,181,.30); }
button { border: none; background: none; -webkit-appearance: none; }
</style>
